import { useSearchParams } from 'react-router';
import StatusFilter from '../shared/StatusFilter.jsx';
import { useReducer, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import TodoForm from '../features/Todos/TodoForm.jsx';
import TodoList from '../features/Todos/TodoList/TodoList.jsx';
import SortBy from '../shared/SortBy.jsx';
import FilterInput from '../shared/FilterInput.jsx';
import useDebounce from '../utils/useDebounce.js';
import {
  todoReducer,
  initialTodoState,
  TODO_ACTIONS,
} from '../reducers/todoReducer.js';

function TodosPage() {
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || 'all';
  const currentPage = Number(searchParams.get('page')) || 1;
  const limit = Number(searchParams.get('limit')) || 10;
  const [state, dispatch] = useReducer(todoReducer, initialTodoState);

  const {
    todoList,
    error,
    filterError,
    isTodoListLoading,
    sortBy,
    sortDirection,
    filterTerm,
    dataVersion,
  } = state;

const debouncedFilterTerm = useDebounce(filterTerm, 300);
const filteredTodos = todoList.filter((todo) => {
  if (status === 'active') return !todo.isCompleted;
  if (status === 'completed') return todo.isCompleted;
  return true;
});

const totalPages = Math.max(1, Math.ceil(filteredTodos.length / limit));
const startIndex = (currentPage - 1) * limit;
const paginatedTodos = filteredTodos.slice(startIndex, startIndex + limit);

useEffect(() => {
  const fetchTodos = async () => {
const paramsObject = {
  sortBy,
  sortDirection,
  limit: 50,
  page: 1,
};

    if (debouncedFilterTerm) {
      paramsObject.find = debouncedFilterTerm;
    }

      const params = new URLSearchParams(paramsObject);

      dispatch({ type: TODO_ACTIONS.FETCH_START });

      try {
        const response = await fetch(`/api/tasks?${params}`, {
          credentials: 'include',
          headers: {
            'X-CSRF-TOKEN': token,
          },
        });

        if (response.status === 401) {
          dispatch({
            type: TODO_ACTIONS.FETCH_ERROR,
            payload: {
              message: 'Unauthorized. Please log in again.',
              isFilterError: false,
            },
          });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load todos.');
        }

        const data = await response.json();

        dispatch({
          type: TODO_ACTIONS.FETCH_SUCCESS,
          payload: {
            todos: data.tasks || [],
          },
        });
      } catch (error) {
        const isFilterError =
          debouncedFilterTerm ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc';

        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            message: isFilterError
              ? `Error filtering/sorting todos: ${error.message}`
              : `Error fetching todos: ${error.message}`,
            isFilterError: Boolean(isFilterError),
          },
        });
      }
    };

    if (token) {
      fetchTodos();
    }
}, [token, sortBy, sortDirection, debouncedFilterTerm, status, currentPage, limit]);

  const addTodo = async (todoTitle) => {
    const temporaryTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: {
        todo: temporaryTodo,
      },
    });

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        body: JSON.stringify({
          title: todoTitle,
          isCompleted: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add todo.');
      }

      const data = await response.json();

      dispatch({
        type: TODO_ACTIONS.ADD_TODO_SUCCESS,
        payload: {
          temporaryId: temporaryTodo.id,
          savedTodo: data.task || data,
        },
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          temporaryId: temporaryTodo.id,
          message: 'Unable to add todo. Please try again.',
        },
      });
    }
  };

  const completeTodo = async (id) => {
    const originalTodo = todoList.find((todo) => todo.id === id);
    const isCompleted = !originalTodo?.isCompleted;

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      payload: { id, isCompleted },
    });

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
	body: JSON.stringify({ isCompleted }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete todo.');
      }

      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          id,
          originalTodo,
          message: 'Unable to complete todo. Please try again.',
        },
      });
    }
  };

  const updateTodo = async (editedTodo) => {
    const originalTodo = todoList.find(
      (todo) => todo.id === editedTodo.id,
    );

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: {
        todo: editedTodo,
      },
    });

    try {
      const response = await fetch(`/api/tasks/${editedTodo.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        body: JSON.stringify({
          title: editedTodo.title,
          isCompleted: editedTodo.isCompleted,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update todo.');
      }

      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          id: editedTodo.id,
          originalTodo,
          message: 'Unable to update todo. Please try again.',
        },
      });
    }
  };

  const deleteTodo = async (id) => {
    const originalIndex = todoList.findIndex((todo) => todo.id === id);
    const originalTodo = todoList[originalIndex];

    if (!originalTodo) return;

    dispatch({
      type: TODO_ACTIONS.DELETE_TODO_START,
      payload: { id },
    });

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'X-CSRF-TOKEN': token,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete todo.');
      }

      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_SUCCESS,
      });
    } catch {
      dispatch({
        type: TODO_ACTIONS.DELETE_TODO_ERROR,
        payload: {
          originalTodo,
          originalIndex,
          message: 'Unable to delete todo. Please try again.',
        },
      });
    }
  };

  return (
    <main>
      <h2>My Todos</h2>

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button
            onClick={() =>
              dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })
            }
          >
            Dismiss
          </button>
        </div>
      )}

      {filterError && (
        <div role="alert">
          <p>{filterError}</p>
          <button
            onClick={() =>
              dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR })
            }
          >
            Clear Filter Error
          </button>
          <button
            onClick={() =>
              dispatch({ type: TODO_ACTIONS.RESET_FILTERS })
            }
          >
            Reset Filters
          </button>
        </div>
      )}

      {isTodoListLoading ? (
        <p>Loading todos...</p>
      ) : (
        <>

          <TodoForm onAddTodo={addTodo} />

          <div className="todo-toolbar">
            <SortBy
              sortBy={sortBy}
              sortDirection={sortDirection}
              onSortByChange={(newSortBy) =>
                dispatch({
                  type: TODO_ACTIONS.SET_SORT,
                  payload: { sortBy: newSortBy },
                })
              }
              onSortDirectionChange={(newDirection) =>
                dispatch({
                  type: TODO_ACTIONS.SET_SORT,
                  payload: { sortDirection: newDirection },
                })
              }
            />

            <FilterInput
              filterTerm={filterTerm}
              onFilterChange={(newTerm) =>
                dispatch({
                  type: TODO_ACTIONS.SET_FILTER,
                  payload: { filterTerm: newTerm },
                })
              }
            />

            <StatusFilter />

            <label>
              Todos per page:
              <select
                value={limit}
                onChange={(event) => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.set('limit', event.target.value);
                  newParams.set('page', '1');
                  setSearchParams(newParams);
                }}
              >
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </label>
          </div>

          <TodoList
            todoList={paginatedTodos}
            onCompleteTodo={completeTodo}
            onUpdateTodo={updateTodo}
            onDeleteTodo={deleteTodo}
	    dataVersion={dataVersion}
            statusFilter={status}
          />

          <div className="pagination-controls">
            <button
              onClick={() => {
                const newParams = new URLSearchParams(searchParams);
                newParams.set('page', currentPage - 1);
                setSearchParams(newParams);
              }}
              disabled={currentPage <= 1}
            >
              Previous
            </button>

            <span>
	    Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => {
                const newParams = new URLSearchParams(searchParams);
                newParams.set('page', currentPage + 1);
                setSearchParams(newParams);
              }}
              disabled={currentPage >= totalPages}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}

export default TodosPage;
