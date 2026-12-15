import { useState, useRef } from 'react';
import TextInputWithLabel from '../../shared/TextInputWithLabel.jsx';
import {
  isValidTodoTitle,
  MAX_TODO_LENGTH,
} from '../../utils/todoValidation.js';

function TodoForm({ onAddTodo }) {
  const [workingTodoTitle, setWorkingTodoTitle] = useState('');
  const inputRef = useRef();

  const handleAddTodo = (event) => {
    event.preventDefault();

    onAddTodo(workingTodoTitle.trim());
    setWorkingTodoTitle('');
    inputRef.current.focus();
  };

  return (
    <form onSubmit={handleAddTodo}>
      <TextInputWithLabel
        elementId="todoTitle"
        labelText="Todo"
        ref={inputRef}
        value={workingTodoTitle}
	onChange={(event) => setWorkingTodoTitle(event.target.value)}
        maxLength={MAX_TODO_LENGTH}
      />

      <button type="submit" disabled={!isValidTodoTitle(workingTodoTitle)}>
        Add Todo
      </button>
    </form>
  );
}

export default TodoForm;
