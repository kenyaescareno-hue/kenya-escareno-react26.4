import { useMemo } from 'react';
import TodoListItem from './TodoListItem.jsx';

function TodoList({ todoList, onCompleteTodo, onUpdateTodo, dataVersion, statusFilter = 'all' }) {
  const filteredTodoList = useMemo(() => {

    return {
      version: dataVersion,
todos: todoList.filter((todo) => {
  switch (statusFilter) {
    case 'active':
      return !todo.isCompleted;
    case 'completed':
      return todo.isCompleted;
    default:
      return true;
  }
}),
    };
}, [todoList, dataVersion, statusFilter]);

  return filteredTodoList.todos.length === 0 ? (
    <p>Add todo above to get started</p>
  ) : (
    <ul>
      {filteredTodoList.todos.map((todo) => (
        <TodoListItem
          key={todo.id}
          todo={todo}
          onCompleteTodo={onCompleteTodo}
          onUpdateTodo={onUpdateTodo}
        />
      ))}
    </ul>
  );
}

export default TodoList;
