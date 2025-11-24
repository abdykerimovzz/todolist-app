import React, { useEffect, useState } from 'react';
import * as api from './api';
import TodoList from './components/TodoList';

const STORAGE_KEY = 'react-todos-v1';
const API_KEY_STORAGE = 'elcho_api_key';

export default function AppRemote() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('all');
  const [useRemote, setUseRemote] = useState(true);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(API_KEY_STORAGE) || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setError('');
      if (useRemote) {
        setLoading(true);
        try {
          let key = apiKey;
          if (!key) {
            try { key = await api.createAccount(); } catch (e) { key = ''; }
            if (key) { setApiKey(key); localStorage.setItem(API_KEY_STORAGE, key); }
          }
          if (!key) throw new Error('No API key');
          const data = await api.getTodos(key);
          setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []);
        } catch (e) {
          console.error(e);
          setError('Remote API unavailable — switched to Local mode.');
          setUseRemote(false);
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) setTodos(JSON.parse(raw));
        } finally { setLoading(false); }
      } else {
        try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) setTodos(JSON.parse(raw)); } catch (e) { console.error(e); }
      }
    })();
  }, [useRemote, apiKey]);

  useEffect(() => { if (!useRemote) localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }, [todos, useRemote]);

  function mapApiToTodo(item) { return { id: item.id || item._id || String(item.createdAt || Date.now()), text: item.text || item.title || item.todo || '', completed: !!item.completed }; }

  async function addTodo(e) {
    e.preventDefault();
    const v = text.trim();
    if (!v) return;
    if (useRemote) {
      setLoading(true);
      try { await api.createTodo(apiKey, v); const data = await api.getTodos(apiKey); setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []); } catch (err) { console.error(err); setError('Failed to add remote todo'); }
      setLoading(false); setText('');
    } else { setTodos([ { id: Date.now().toString(), text: v, completed: false }, ...todos ]); setText(''); }
  }

  async function toggleTodo(id) {
    if (useRemote) {
      setLoading(true);
      try { const t = todos.find(x => x.id === id); await api.updateTodo(apiKey, id, { completed: !t.completed }); const data = await api.getTodos(apiKey); setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []); } catch (err) { console.error(err); setError('Failed to update remote todo'); }
      setLoading(false);
    } else { setTodos(todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))); }
  }

  async function deleteTodo(id) {
    if (useRemote) {
      setLoading(true);
      try { await api.deleteTodo(apiKey, id); const data = await api.getTodos(apiKey); setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []); } catch (err) { console.error(err); setError('Failed to delete remote todo'); }
      setLoading(false);
    } else { setTodos(todos.filter(t => t.id !== id)); }
  }

  async function editTodo(id, newText) {
    if (useRemote) {
      setLoading(true);
      try { await api.updateTodo(apiKey, id, { text: newText }); const data = await api.getTodos(apiKey); setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []); } catch (err) { console.error(err); setError('Failed to edit remote todo'); }
      setLoading(false);
    } else { setTodos(todos.map(t => (t.id === id ? { ...t, text: newText } : t))); }
  }

  function clearCompleted() {
    if (useRemote) {
      (async () => { setLoading(true); try { const completed = todos.filter(t => t.completed); for (const t of completed) await api.deleteTodo(apiKey, t.id); const data = await api.getTodos(apiKey); setTodos(Array.isArray(data) ? data.map(mapApiToTodo) : []); } catch (err) { console.error(err); setError('Failed clearing completed on remote'); } setLoading(false); })();
    } else { setTodos(todos.filter(t => !t.completed)); }
  }

  const filtered = todos.filter(t => (filter === 'active' ? !t.completed : filter === 'completed' ? t.completed : true));
  const remaining = todos.filter(t => !t.completed).length;

  return (
    <div className="App">
      <div className="todo-app">
        <h1 className="title">Todo List</h1>

        <div className="mode-row">
          <label><input type="radio" checked={useRemote} onChange={() => setUseRemote(true)} /> Remote API</label>
          <label><input type="radio" checked={!useRemote} onChange={() => setUseRemote(false)} /> Local</label>
          {useRemote && (
            <div className="api-key-row">
              <input className="api-key-input" placeholder="API key (leave blank to auto-generate)" value={apiKey} onChange={e => setApiKey(e.target.value)} />
              <button className="small" onClick={async () => { try { const k = await api.createAccount(); if (k) { setApiKey(k); localStorage.setItem(API_KEY_STORAGE, k); } else setError('Auto-generation not available'); } catch (err) { setError('Failed to generate key'); } }}>Generate key</button>
              <button className="small" onClick={() => { localStorage.setItem(API_KEY_STORAGE, apiKey); setError(''); }}>Save key</button>
            </div>
          )}
        </div>

        {error && <div className="error">{error}</div>}

        <form className="todo-form" onSubmit={addTodo}>
          <input className="new-todo" placeholder="What needs to be done?" value={text} onChange={e => setText(e.target.value)} />
          <button className="add-btn" type="submit" disabled={loading}>{loading ? '...' : 'Add'}</button>
        </form>

        <div className="controls">
          <div className="filters">
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
            <button className={filter === 'active' ? 'active' : ''} onClick={() => setFilter('active')}>Active</button>
            <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Completed</button>
          </div>
          <div className="actions">
            <span className="remaining">{remaining} left</span>
            <button className="clear-btn" onClick={clearCompleted} disabled={loading}>Clear completed</button>
          </div>
        </div>

        <TodoList todos={filtered} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />

        <footer className="footer-note">{useRemote ? 'Using remote API (ElchoCrud).' : 'Todos are saved to your browser (localStorage).'}</footer>
      </div>
    </div>
  );
}
