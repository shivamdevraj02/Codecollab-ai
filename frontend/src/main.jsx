import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import Landing from './Landing.jsx';
import { lazy, Suspense } from 'react';
const Workspace = lazy(() => import('./Workspace.jsx'));
import { api } from './api.js';
import './index.css';

function AuthForm({ register, onUser }) {
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const go = useNavigate();
  const fields = register ? [['fullName','Full name'],['username','Username'],['email','Email'],['password','Password'],['confirmPassword','Confirm password']] : [['email','Email'],['password','Password']];
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { onUser(await api(register ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)))); go('/dashboard'); }
    catch (x) { setError(x.message); } finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-sm p-6 pt-20">
    <h1 className="mb-6 text-2xl font-semibold">{register ? 'Create your account' : 'Log in'}</h1>
    <form onSubmit={submit} className="space-y-4">
      {fields.map(([n, label]) => <label key={n} className="block text-sm text-zinc-400">{label}
        <input name={n} required className="field mt-1 text-white" type={/password/i.test(n) && !show ? 'password' : n === 'email' ? 'email' : 'text'} /></label>)}
      <label className="flex gap-2 text-sm"><input type="checkbox" onChange={e => setShow(e.target.checked)} />Show password</label>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    </form>
    <Link className="mt-4 block text-sm text-blue-400" to={register ? '/login' : '/register'}>{register ? 'I already have an account' : 'Create an account'}</Link>
  </main>;
}

function App() {
  const [user, setUser] = useState();
  const [error, setError] = useState('');
  useEffect(() => { api('/auth/me').then(setUser).catch(() => setUser(null)); }, []);
  if (user === undefined) return <p className="p-8 text-zinc-400">Loading…</p>;
  const logout = () => api('/auth/logout', {}).then(() => setUser(null)).catch(e => setError(e.message));
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <AuthForm key="l" onUser={setUser} />} />
    <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <AuthForm key="r" register onUser={setUser} />} />
    <Route path="/dashboard" element={user ? <main className="p-8"><h1 className="text-2xl">Welcome, {user.username}</h1><p className="my-4 text-zinc-400">Open a local draft to explore the editor. Export your project before leaving.</p><Link className="btn mr-3" to="/workspace/draft">Open local draft</Link><button className="btn" onClick={logout}>Log out</button><p role="alert">{error}</p></main> : <Navigate to="/login" />} />
    <Route path="/workspace/draft" element={user ? <Suspense fallback={<p className="p-8">Loading editor…</p>}><Workspace /></Suspense> : <Navigate to="/login" />} />
    <Route path="*" element={<main className="p-8">Page not found. <Link to="/">Go home</Link></main>} />
  </Routes>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);

