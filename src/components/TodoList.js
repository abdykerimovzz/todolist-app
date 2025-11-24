import React from 'react';
import TodoItem from './TodoItem';

export default function TodoList({ todos = [], onToggle, onDelete, onEdit }) {
  if (!todos || todos.length === 0) return <div className="empty">No todos yet — add one above.</div>;

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
          <TodoItem todo={todo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />
        </li>
      ))}
    </ul>
  );
}
