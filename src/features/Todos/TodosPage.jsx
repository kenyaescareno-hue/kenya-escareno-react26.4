import { useEffect, useState, useCallback } from 'react';
import TodoForm from './TodoForm.jsx';
import TodoList from './TodoList/TodoList.jsx';
import SortBy from '../../shared/SortBy.jsx';
import FilterInput from '../../shared/FilterInput.jsx';
import useDebounce from '../../utils/useDebounce.js';

function TodosPage({ token }) {
  const [todoList, setTodoList] = useState([]);
  const [error, setError] = useState('');
  const [isTodoListLoading, setIsTodoListLoading] = useState(true);

  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');

  const [filterTerm, setFilterTerm] = useState('');
  const debouncedFilterTerm = useDebounce(filterTerm, 300);

  const [dataVersion, setDataVersion] = useState(0);
  const [filterError, setFilterError] = useState('');

  const invalidateCache = useCallback(() => {
    setDataVersion((prev) => prev + 1);
  }, []);

  const handleFilterChange = (newTerm) => {
    setFilterTerm(newTerm);
  };

  useEffect(() => {
    const fetchTodos = async () => {
      const paramsObject = {
        sortBy,
        sortDirection,
        limit: 100,
      };

      if (debouncedFilterTerm) {
        paramsObject.find = debouncedFilterTerm;
      }

      const params = new URLSearchParams(paramsObject);

      try {
        const response = await fetch(`/api/tasks?${params}`, {
          credentials: 'include',
          headers: {
            'X-CSRF-TOKEN': token,
          },
        });

        if (response.status === 401) {
          setError('Unauthorized. Please log in again.');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load todos.');
        }

        const data = await response.json();
        setTodoList(data.tasks || []);
        setFilterError('');
      } catch (error) {
        if (
          debouncedFilterTerm ||
          sortBy !== 'createdAt' ||
          sortDirection !== 'desc'
        ) {
          setFilterError(
            `Error filtering/sorting todos: ${error.message}`,
          );
        } else {
          setError(`Error fetching todos: ${error.message}`);
        }
      } finally {
        setIsTodoListLoading(false);
      }
    };

    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm]);

  const addTodo = async (todoTitle) => {
    const temporaryTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };

    setTodoList((previousTodos) => [temporaryTodo, ...previousTodos]);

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

      setTodoList((previousTodos) =>
        previousTodos.map((todo) =>
          todo.id === temporaryTodo.id ? data.task || data : todo,
        ),
      );

      invalidateCache();
    } catch (error) {
      setTodoList((previousTodos) =>
        previousTodos.filter((todo) => todo.id !== temporaryTodo.id),
      );
      setError('Unable to add todo. Please try again.');
    }
  };

  const completeTodo = async (id) => {
    const originalTodo = todoList.find((todo) => todo.id === id);

    setTodoList((previousTodos) =>
      previousTodos.map((todo) =>
        todo.id === id ? { ...todo, isCompleted: true } : todo,
      ),
    );

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': token,
        },
        body: JSON.stringify({ isCompleted: true }),
      });

      if (!response.ok) {
        throw new Error('Failed to complete todo.');
      }

      invalidateCache();
    } catch (error) {
      setTodoList((previousTodos) =>
        previousTodos.map((todo) =>
          todo.id === id ? originalTodo : todo,
        ),
      );
      setError('Unable to complete todo. Please try again.');
    }
  };

  const updateTodo = async (editedTodo) => {
    const originalTodo = todoList.find(
      (todo) => todo.id === editedTodo.id,
    );

    setTodoList((previousTodos) =>
      previousTodos.map((todo) =>
        todo.id === editedTodo.id ? editedTodo : todo,
      ),
    );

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

      invalidateCache();
    } catch (error) {
      setTodoList((previousTodos) =>
        previousTodos.map((todo) =>
          todo.id === editedTodo.id ? originalTodo : todo,
        ),
      );
      setError('Unable to update todo. Please try again.');
    }
  };

  return (
    <main>
      <h2>My Todos</h2>

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      {filterError && (
        <div role="alert">
          <p>{filterError}</p>
          <button onClick={() => setFilterError('')}>
            Clear Filter Error
          </button>
          <button
            onClick={() => {
              setFilterTerm('');
              setSortBy('createdAt');
              setSortDirection('desc');
              setFilterError('');
            }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {isTodoListLoading ? (
        <p>Loading todos...</p>
      ) : (
        <>
          <SortBy
            sortBy={sortBy}
            sortDirection={sortDirection}
            onSortByChange={setSortBy}
            onSortDirectionChange={setSortDirection}
          />

          <FilterInput
            filterTerm={filterTerm}
            onFilterChange={handleFilterChange}
          />

          <TodoForm onAddTodo={addTodo} />

          <TodoList
            todoList={todoList}
            onCompleteTodo={completeTodo}
            onUpdateTodo={updateTodo}
            dataVersion={dataVersion}
          />
        </>
      )}
    </main>
  );
}

export default TodosPage;
