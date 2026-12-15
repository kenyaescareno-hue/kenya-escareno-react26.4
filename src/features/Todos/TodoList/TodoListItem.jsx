
import { useState } from 'react';
import TextInputWithLabel from '../../../shared/TextInputWithLabel.jsx';
import {
  isValidTodoTitle,
  MAX_TODO_LENGTH,
} from '../../../utils/todoValidation.js';

function TodoListItem({
  todo,
  onCompleteTodo,
  onUpdateTodo,
  onDeleteTodo,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [workingTitle, setWorkingTitle] = useState(todo.title);

  const handleCancel = () => {
    setWorkingTitle(todo.title);
    setIsEditing(false);
  };

  const handleEdit = (event) => {
    setWorkingTitle(event.target.value);
  };

  const handleUpdate = (event) => {
    if (!isEditing) return;

    event.preventDefault();

    if (!isValidTodoTitle(workingTitle)) return;

    onUpdateTodo({ ...todo, title: workingTitle });
    setIsEditing(false);
  };

  return (
    <li>
      <form onSubmit={handleUpdate}>
        {isEditing ? (
          <>
            <TextInputWithLabel
              elementId={`todo${todo.id}`}
              labelText="Todo"
              value={workingTitle}
              onChange={handleEdit}
	      maxLength={MAX_TODO_LENGTH}
            />
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdate}
              disabled={!isValidTodoTitle(workingTitle)}
            >
              Update
            </button>
          </>
        ) : (
          <>
            <label>
              <input
                type="checkbox"
                id={`checkbox${todo.id}`}
                checked={todo.isCompleted}
                onChange={() => onCompleteTodo(todo.id)}
              />
            </label>
            <span onClick={() => setIsEditing(true)}>{todo.title}</span>
	    <button
  type="button"
  onClick={() => onDeleteTodo(todo.id)}
>
  Delete
</button>
          </>
        )}
      </form>
    </li>
  );
}

export default TodoListItem;
