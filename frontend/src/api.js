const base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export async function api(path, body, retry = true) {
  const res = await fetch(base + path, { method: body ? 'POST' : 'GET', credentials: 'include',
    headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  if (res.status === 401 && retry && path === '/auth/me') { await api('/auth/refresh', {}, false); return api(path, body, false); }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || 'Request failed');
  return json.data;
}
