import React, { useState, useRef, useEffect } from 'react';

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(todo.text || '');
  const inputRef = useRef(null);

  useEffect(() => { setValue(todo.text || ''); }, [todo.text]);
  useEffect(() => { if (editing && inputRef.current) inputRef.current.focus(); }, [editing]);

  function save() {
    const v = value.trim();
    if (!v) return;
    if (v !== todo.text) onEdit(todo.id, v);
    setEditing(false);
  }

  function onKey(e) {
    if (e.key === 'Enter') save();
    if (e.key === 'Escape') { setValue(todo.text || ''); setEditing(false); }
  }

  return (
    <div className="todo-main">
      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input type="checkbox" checked={!!todo.completed} onChange={() => onToggle(todo.id)} />
        {!editing ? (
          <span className="todo-text" onDoubleClick={() => setEditing(true)}>{todo.text}</span>
        ) : (
          <input
            ref={inputRef}
            className="edit-input"
            value={value}
            onChange={e => setValue(e.target.value)}
            onBlur={save}
            onKeyDown={onKey}
          />
        )}
      </label>

      <div className="todo-buttons">
        <button className="edit-btn" onClick={() => setEditing(true)}>Edit</button>
        <button className="delete-btn" onClick={() => onDelete(todo.id)}>Delete</button>
      </div>
    </div>
  );
}
