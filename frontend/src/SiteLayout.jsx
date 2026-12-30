import { Link, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import './site.css';

export function CodeMark() {
  return <span className="site-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6 2 12l6 6 M16 6l6 6-6 6 M14 3l-4 18"/></svg></span>;
}
export default function SiteLayout({user, logout, children}) {
  const {pathname, hash} = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'smooth'});
    else window.scrollTo(0,0);
  }, [pathname, hash, user]);
  return <div className="site-shell" onClickCapture={e => {
    if (!pathname.startsWith("/workspace/")) return;
    const link = e.target.closest("a");
    if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !window.confirm("Leave this local session? Export your project first to keep it.")) {
      e.preventDefault(); e.stopPropagation();
    }
  }}>
    <header className="site-header"><div className="site-container site-nav">
      <Link to="/" className="site-brand"><CodeMark/><span>CodeCollab <b>AI</b></span></Link>
      <nav className="site-links" aria-label="Main navigation">
        <Link to="/#features">Features</Link><Link to="/#how">How it works</Link><Link to="/#stack">Tech stack</Link>
      </nav>
      <div className="site-actions">{user ? <><Link className="site-button" to="/dashboard">Dashboard</Link><button className="site-button site-primary" onClick={logout}>Log out</button></> : <><Link to="/login">Log in</Link><Link className="site-button site-primary" to="/register">Get started <span aria-hidden="true">→</span></Link></>}</div>
    </div></header>
    <div className="site-content">{children}</div>
    <footer className="site-footer"><div className="site-container site-footer-inner">
      <Link to="/" className="site-brand"><CodeMark/><span>CodeCollab <b>AI</b></span></Link>
      <span>Code Together. Build Together.</span>
      <nav aria-label="Footer navigation"><Link to="/#features">Features</Link><Link to="/#stack">Tech stack</Link><Link to="/">Home</Link></nav>
    </div></footer>
  </div>;
}


