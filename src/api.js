const BASE = 'https://crud.elcho.dev/api/v1';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    const err = new Error(`Request failed ${res.status} ${res.statusText} - ${text}`);
    err.status = res.status;
    throw err;
  }
  const body = await res.json().catch(() => null);
  return body;
}

export async function createAccount() {
  const body = await request(`${BASE}/accounts`, { method: 'POST', body: JSON.stringify({}) });
  if (!body) return '';
  const key = body.key || body.apiKey || body.id || body._id || '';
  return key;
}

export async function getTodos(key) {
  return await request(`${BASE}/${encodeURIComponent(key)}/todos`);
}

export async function createTodo(key, text) {
  return await request(`${BASE}/${encodeURIComponent(key)}/todos`, { method: 'POST', body: JSON.stringify({ text }) });
}

export async function updateTodo(key, id, patch) {
  return await request(`${BASE}/${encodeURIComponent(key)}/todos/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function deleteTodo(key, id) {
  return await request(`${BASE}/${encodeURIComponent(key)}/todos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

const api = { createAccount, getTodos, createTodo, updateTodo, deleteTodo };
export default api;
