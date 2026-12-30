import { Link } from 'react-router-dom';
import './landing.css';

const paths = {
  mark: 'M8 6 2 12l6 6 M16 6l6 6-6 6 M14 3l-4 18',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 21v-2a4 4 0 0 0-3-3.9 M16 3.2a4 4 0 0 1 0 7.6',
  terminal: 'M4 6l6 6-6 6 M12 18h8',
  spark: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  layers: 'M12 3 2 8l10 5 10-5-10-5 M2 12l10 5 10-5 M2 16l10 5 10-5',
  arrow: 'M4 12h16 M14 6l6 6-6 6',
  folder: 'M3 6h7l2 3h9v10H3z',
  play: 'M8 5l11 7-11 7z'
};
function Icon({ name, size = 22 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
const features = [
  ['users', 'Real-time collaboration', 'Build side by side in a shared workspace with live presence and cursors.'],
  ['terminal', 'Code execution', 'Run programs and inspect output in a focused terminal panel.'],
  ['spark', 'AI assistance', 'Explore explanations, hints and test ideas with an integrated assistant.'],
  ['folder', 'Project files', 'Organize your work into files and folders with an editor built for code.'],
  ['layers', 'Version history', 'Save checkpoints and compare changes as your project evolves.'],
  ['users', 'Team chat', 'Discuss changes with teammates alongside the code.']
];
function EditorPreview() {
  return <div className="preview" aria-label="Illustration of the CodeCollab workspace">
    <div className="preview-bar"><div className="dots"><i/><i/><i/></div><span>workspace / team-project</span><div className="avatars"><b>AS</b><b>RK</b></div></div>
    <div className="preview-body">
      <div className="preview-tree"><small>EXPLORER</small><p><Icon name="folder" size={15}/> project</p><p className="tree-file">◇ &nbsp; main.js</p><p className="tree-file">◇ &nbsp; utils.js</p><p className="tree-file">≡ &nbsp; README.md</p></div>
      <div className="preview-code"><div className="code-tab">JS &nbsp; main.js</div>
        <div className="code-lines">
          <div><em>01</em><span className="kw">import</span> {'{ greet }'} <span className="kw">from</span> <span className="str">'./utils'</span></div>
          <div><em>02</em></div>
          <div><em>03</em><span className="kw">const</span> team = [<span className="str">'Asha'</span>, <span className="str">'Ravi'</span>]<span className="cursor">Asha</span></div>
          <div><em>04</em>team.forEach(name =&gt; {'{'}</div>
          <div><em>05</em>&nbsp; console.log(greet(name))</div>
          <div><em>06</em>{'}'}</div>
        </div>
        <div className="terminal-preview"><small>TERMINAL</small><p><span>›</span> node main.js</p><p className="terminal-out">Hello, Asha<br/>Hello, Ravi</p></div><div className="ai-preview"><Icon name="spark" size={14}/><span><b>AI assistant</b> · Explain this code</span></div>
      </div>
    </div>
    <div className="preview-foot"><span>● &nbsp; Workspace preview</span><span>JavaScript</span></div>
  </div>;
}
export default function Landing() {
  return <div className="landing">
    <nav className="land-nav wrap">
      <Link to="/" className="brand"><span className="brand-icon"><Icon name="mark" size={20}/></span>CodeCollab <span className="brand-ai">AI</span></Link>
      <div className="nav-links"><a href="#features">Features</a><a href="#how">How it works</a><a href="#stack">Tech stack</a></div>
      <div className="nav-actions"><Link to="/login">Log in</Link><Link className="land-btn primary" to="/register">Get started <Icon name="arrow" size={16}/></Link></div>
    </nav>
    <main>
      <section className="hero wrap">
        <div className="hero-copy"><div className="eyebrow"><Icon name="spark" size={15}/> Collaborative coding workspace</div>
          <h1>Code Together.<br/><span>Build Together.</span></h1>
          <p>A real-time collaborative coding workspace powered by AI. Write, run, debug, and build together from anywhere.</p>
          <div className="hero-actions"><Link className="land-btn primary" to="/register">Start coding <Icon name="arrow" size={17}/></Link><a className="land-btn secondary" href="#features">Explore features</a></div>
        </div>
        <EditorPreview/>
      </section>
      <section id="features" className="land-section wrap"><div className="section-head"><span className="section-kicker">WORKSPACE FEATURES</span><h2>Tools for building together</h2><p>Explore the planned workspace capabilities.</p></div>
        <div className="feature-grid">{features.map(([icon, title, desc]) => <article className="feature-card" key={title}><span className="feature-icon"><Icon name={icon}/></span><h3>{title}</h3><p>{desc}</p></article>)}</div>
      </section>
      <section id="how" className="land-section wrap"><div className="section-head"><span className="section-kicker">GETTING STARTED</span><h2>How it works</h2></div>
        <div className="steps">{[['01','Create an account','Sign up to access your dashboard.'],['02','Set up a workspace','Create a coding room for your project.'],['03','Build as a team','Invite collaborators and work together.']].map(([n,t,d]) => <article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div>
      </section>
      <section id="stack" className="land-section wrap"><div className="section-head"><span className="section-kicker">TECHNOLOGY</span><h2>Built with familiar tools</h2></div><div className="stack">{['React','Node.js','MongoDB','Monaco','Yjs','Socket.IO'].map(t => <span key={t}>{t}</span>)}</div><p className="stack-note">Planned languages include JavaScript, Python, C, C++ and Java.</p></section>
      <section className="wrap"><div className="cta"><div><h2>Ready to get started?</h2><p>Create your CodeCollab AI account.</p></div><Link className="land-btn primary" to="/register">Get started <Icon name="arrow" size={17}/></Link></div></section>
    </main>
    <footer className="wrap land-footer"><Link to="/" className="brand"><span className="brand-icon"><Icon name="mark" size={18}/></span>CodeCollab AI</Link><span>Code Together. Build Together.</span><Link to="/login">Log in</Link></footer>
  </div>;
}


