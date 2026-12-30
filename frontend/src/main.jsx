import { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Landing from './Landing.jsx';
import SiteLayout from './SiteLayout.jsx';
import { api } from './api.js';
import './index.css';

const Workspace = lazy(() => import('./Workspace.jsx'));

function AuthForm({register, onUser}) {
  const [error,setError] = useState(''), [busy,setBusy] = useState(false), [show,setShow] = useState(false);
  const go = useNavigate();
  const fields = register ? [['fullName','Full name'],['username','Username'],['email','Email'],['password','Password'],['confirmPassword','Confirm password']] : [['email','Email'],['password','Password']];
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { onUser(await api(register ? '/auth/register' : '/auth/login', Object.fromEntries(new FormData(e.target)))); go('/dashboard'); }
    catch (x) { setError(x.message); } finally { setBusy(false); }
  }
  return <main className="auth-page"><div className="auth-card">
    <div className="dash-kicker">CODECOLLAB ACCOUNT</div>
    <h1>{register ? 'Create your account' : 'Log in'}</h1>
    <p className="auth-description">{register ? 'Set up your account to open your coding dashboard.' : 'Welcome back. Continue to your coding dashboard.'}</p>
    <form onSubmit={submit} className="space-y-4">
      {fields.map(([n,label]) => <label key={n} className="block text-sm">{label}
        <input name={n} required className="field mt-1" type={/password/i.test(n) && !show ? 'password' : n === 'email' ? 'email' : 'text'} /></label>)}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)}/>Show password</label>
      {error && <p role="alert" className="text-red-400">{error}</p>}
      <button className="btn w-full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    </form>
    <Link className="auth-link mt-5 block text-sm" to={register ? '/login' : '/register'}>{register ? 'Already have an account? Log in' : 'New here? Create an account'}</Link>
  </div></main>;
}

function Dashboard({user}) {
  return <main className="dashboard-page">
    <div className="dash-kicker">YOUR DASHBOARD</div>
    <h1>Welcome, {user.username}</h1>
    <p className="muted dash-intro">Your CodeCollab workspace starts here.</p>
    <div className="dash-grid">
      <article className="dash-card"><span className="dash-icon" aria-hidden="true">⌘</span>
        <h2>Local coding workspace</h2><p className="muted">Explore the editor, organize files and export your project. Drafts stay in this browser session.</p>
        <Link className="site-button site-primary" to="/workspace/draft">Open local draft <span aria-hidden="true">→</span></Link>
      </article>
      <article className="dash-card"><span className="dash-icon" aria-hidden="true">▤</span>
        <h2>Account</h2><p className="muted">Signed in as {user.username}.</p>
        <Link className="site-button" to="/">Visit home</Link>
      </article>
    </div>
  </main>;
}

function App() {
  const [user,setUser] = useState();
  const [error,setError] = useState('');
  const [loggingOut,setLoggingOut] = useState(false);
  const go = useNavigate();
  const {pathname} = useLocation();
  useEffect(() => { api('/auth/me').then(setUser).catch(() => setUser(null)); }, []);
  async function logout() {
    if (loggingOut) return;
    if (pathname.startsWith('/workspace/') && !window.confirm('Leave this local session? Export your project first to keep it.')) return;
    setLoggingOut(true); setError('');
    try { await api('/auth/logout', {}); setUser(null); go('/', {replace:true}); }
    catch (e) { setError(e.message); } finally { setLoggingOut(false); }
  }
  return <SiteLayout user={user} logout={logout}>
    {error && <p role="alert" className="mx-auto max-w-5xl p-3 text-red-400">{error}</p>}
    {user === undefined ? <p className="p-8 text-zinc-400">Loading…</p> : <Routes>
      <Route path="/" element={<Landing user={user}/>}/>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace/> : <AuthForm key="login" onUser={setUser}/>}/>
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace/> : <AuthForm key="register" register onUser={setUser}/>}/>
      <Route path="/dashboard" element={user ? <Dashboard user={user}/> : <Navigate to="/login" replace/>}/>
      <Route path="/workspace/draft" element={user ? <Suspense fallback={<p className="p-8">Loading editor…</p>}><Workspace/></Suspense> : <Navigate to="/login" replace/>}/>
      <Route path="*" element={<main className="dashboard-page"><h1>Page not found</h1><Link className="site-button" to="/">Go home</Link></main>}/>
    </Routes>}
  </SiteLayout>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);

