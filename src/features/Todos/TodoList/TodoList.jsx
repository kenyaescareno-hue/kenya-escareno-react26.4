import TodoListItem from './TodoListItem.jsx';

function TodoList({
  todoList,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
  statusFilter = 'all',
}) {
  return todoList.length === 0 ? (
    <p>
      {statusFilter === 'active'
        ? 'No active todos!'
        : statusFilter === 'completed'
          ? 'No completed todos yet!'
          : 'No todos yet. Add one to get started!'}
    </p>
  ) : (
    <ul>
      {todoList.map((todo) => (
        <TodoListItem
          key={todo.id}
          todo={todo}
          onCompleteTodo={onCompleteTodo}
          onUpdateTodo={onUpdateTodo}
	  onDeleteTodo={onDeleteTodo}
        />
      ))}
    </ul>
  );
}

export default TodoList;
