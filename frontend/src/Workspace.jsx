import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './workspace.css';

const initial = [
  { path: 'src', kind: 'folder' },
  { path: 'src/main.js', kind: 'file', content: "const greet = (name) => `Hello, ${name}!`;\n\nconsole.log(greet('CodeCollab'));\n" },
  { path: 'README.md', kind: 'file', content: '# My workspace\n\nDescribe your project here.\n' }
];
const languages = { js:'JavaScript', jsx:'JavaScript', ts:'TypeScript', tsx:'TypeScript', py:'Python', cpp:'C++', c:'C', java:'Java', md:'Markdown', json:'JSON', html:'HTML', css:'CSS' };
const language = path => languages[path?.split('.').pop()] || 'Plain text';
const name = path => path.split('/').pop();
const parent = path => path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : '';
const tokens = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|#[^\n]*|\b(?:const|let|var|function|return|import|from|export|class|if|else|for|while|new|def|print|public|static|void|int|true|false|null|async|await)\b|\b\d+(?:\.\d+)?\b)/g;
function highlight(text) {
  return text.split(tokens).map((part, i) => {
    if (i % 2 === 0) return part;
    const cls = /^['"`]/.test(part) ? 'tok-string' : /^(\/\/|#)/.test(part) ? 'tok-comment' : /^\d/.test(part) ? 'tok-number' : 'tok-key';
    return <span className={cls} key={i}>{part}</span>;
  });
}
function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export default function Workspace() {
  const [items, setItems] = useState(initial);
  const [tabs, setTabs] = useState(['src/main.js']);
  const [active, setActive] = useState('src/main.js');
  const [collapsed, setCollapsed] = useState([]);
  const [folder, setFolder] = useState('');
  const [dialog, setDialog] = useState(null);
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState('');
  const [size, setSize] = useState(14);
  const [wrap, setWrap] = useState(false);
  const [checkpoints, setCheckpoints] = useState([]);
  const [light, setLight] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const edit = useRef(null), overlay = useRef(null), numbers = useRef(null), upload = useRef(null);
  useEffect(() => {
    const warn = e => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);
  const file = items.find(x => x.path === active && x.kind === 'file');
  const visible = useMemo(() => [...items].sort((a,b) => a.path.localeCompare(b.path)).filter(x => !collapsed.some(p => x.path.startsWith(p + '/'))), [items, collapsed]);
  function open(path) {
    const item = items.find(x => x.path === path);
    if (item.kind === 'folder') {
      setFolder(path); setCollapsed(v => v.includes(path) ? v.filter(p => p !== path) : [...v, path]); return;
    }
    setActive(path); setFolder(parent(path)); setTabs(v => v.includes(path) ? v : [...v, path]);
  }
  function close(path) {
    const next = tabs.filter(p => p !== path); setTabs(next);
    if (active === path) setActive(next[next.length - 1] || '');
  }
  function show(type, path = '') {
    setDialog({type, path}); setInput(type === 'rename' ? name(path) : ''); setNotice('');
  }
  function perform(e) {
    e.preventDefault();
    const {type, path} = dialog;
    if (type === 'delete') {
      const keep = p => p !== path && !p.startsWith(path + '/');
      const nextTabs = tabs.filter(keep); setItems(v => v.filter(x => keep(x.path))); setTabs(nextTabs);
      if (!keep(active)) setActive(nextTabs[nextTabs.length - 1] || '');
      setFolder(''); setDialog(null); setNotice('Deleted.'); return;
    }
    const value = input.trim();
    if (!value || /[\\/\x00-\x1f]/.test(value) || value === '.' || value === '..') { setNotice('Enter a name without slashes.'); return; }
    const base = type === 'rename' ? parent(path) : folder;
    const dest = base ? base + '/' + value : value;
    if (items.some(x => x.path === dest && x.path !== path)) { setNotice('That name already exists.'); return; }
    if (type === 'rename') {
      const replace = p => p === path || p.startsWith(path + '/') ? dest + p.slice(path.length) : p;
      setItems(v => v.map(x => ({...x, path: replace(x.path)})));
      setTabs(v => v.map(replace)); setActive(replace(active)); setFolder(replace(folder));
      setCollapsed(v => v.map(replace));
    } else {
      const kind = type === 'folder' ? 'folder' : 'file';
      setItems(v => [...v, {path:dest, kind, ...(kind === 'file' ? {content:''} : {})}]);
      if (kind === 'file') { setActive(dest); setTabs(v => [...v, dest]); }
      setCollapsed(v => v.filter(p => p !== base));
    }
    setDialog(null); setNotice('');
  }
  function update(value) { setItems(v => v.map(x => x.path === active ? {...x, content:value} : x)); }
  function keydown(e) {
    if (e.key === 'Tab') {
      e.preventDefault(); const el = e.currentTarget, start = el.selectionStart, end = el.selectionEnd;
      update(el.value.slice(0,start) + '  ' + el.value.slice(end));
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2; });
    }
  }
  function syncScroll(e) {
    if (overlay.current) { overlay.current.scrollTop = e.currentTarget.scrollTop; overlay.current.scrollLeft = e.currentTarget.scrollLeft; }
    if (numbers.current) numbers.current.scrollTop = e.currentTarget.scrollTop;
  }
  async function importProject(e) {
    const chosen = e.target.files?.[0]; if (!chosen) return;
    try {
      const data = JSON.parse(await chosen.text());
      if (!Array.isArray(data) || !data.length || data.some(x => !x || typeof x.path !== 'string' || !x.path || x.path.split('/').some(s => !s || s === '.' || s === '..' || s.includes('\\')) || !['file','folder'].includes(x.kind) || (x.kind === 'file' && typeof x.content !== 'string')) || new Set(data.map(x => x.path)).size !== data.length) throw Error();
      const first = data.find(x => x.kind === 'file')?.path || '';
      setItems(data); setActive(first); setTabs(first ? [first] : []); setFolder(''); setCollapsed([]); setCheckpoints([]); setNotice('Project imported.');
    } catch { setNotice('Could not read this project file.'); }
    e.target.value = '';
  }
  function checkpoint() {
    setCheckpoints(v => [{date:new Date().toISOString(), items: items.map(x => ({...x}))}, ...v]); setNotice('Checkpoint saved for this session.');
  }
  function restore(index) {
    const next = checkpoints[index].items;
    setCheckpoints(v => [{date:new Date().toISOString(),items:items.map(x => ({...x}))}, ...v]);
    const first = next.find(x => x.kind === 'file')?.path || '';
    setItems(next.map(x => ({...x}))); setActive(first); setTabs(first ? [first] : []); setFolder(''); setDialog(null); setNotice('Checkpoint restored. Previous state saved as a checkpoint.');
  }
  return <main className={'workspace ' + (light ? 'workspace-light' : '')}>
    <header className="ws-top"><Link to="/dashboard" onClick={e => { if (!window.confirm('Leave this local session? Export your project first to keep it.')) e.preventDefault(); }}>← Dashboard</Link><strong>Local workspace</strong><span className="ws-indicator">● Local session</span>
      <div className="ws-tools"><button onClick={() => upload.current.click()}>Import</button><input ref={upload} type="file" accept=".json,application/json" hidden onChange={importProject}/>
      <button onClick={() => download('codecollab-project.json', JSON.stringify(items,null,2), 'application/json')}>Export project</button></div></header>
    <div className="ws-main">
      <aside className={'ws-explorer ' + (!sidebar ? 'ws-collapsed' : '')}>
        <button className="ws-toggle" onClick={() => setSidebar(!sidebar)} aria-label="Toggle explorer">▤</button>
        {sidebar && <><div className="ws-heading">EXPLORER <span><button title="New file" onClick={() => show('file')}>＋</button><button title="New folder" onClick={() => show('folder')}>▣</button></span></div>
        <button className="ws-root" onClick={() => setFolder('')}>⌄ PROJECT</button>
        {visible.map(x => <div key={x.path} className={'ws-tree-row ' + (active === x.path ? 'selected' : '')} style={{paddingLeft:12 + x.path.split('/').length * 12}}>
          <button className="ws-item" onClick={() => open(x.path)}>{x.kind === 'folder' ? (collapsed.includes(x.path) ? '▸' : '▾') : '◇'} &nbsp;{name(x.path)}</button>
          <button className="ws-more" title="File actions" onClick={() => show('actions', x.path)}>⋯</button>
        </div>)}
        <p className="ws-folder">New items in /{folder || ''}</p></>}
      </aside>
      <section className="ws-editor">
        <div className="ws-tabs">{tabs.map(p => <div key={p} className={'ws-tab ' + (active === p ? 'selected' : '')}><button onClick={() => {setActive(p);setFolder(parent(p));}}>{name(p)}</button><button aria-label={'Close ' + name(p)} onClick={() => close(p)}>×</button></div>)}</div>
        {file ? <div className="ws-edit-area" style={{'--editor-size':size + 'px'}}>
          <div className="ws-numbers" ref={numbers}>{file.content.split('\n').map((_,i) => <div key={i}>{i+1}</div>)}</div>
          <div className="ws-code">
            <pre ref={overlay} className={wrap ? 'ws-wrap' : ''} aria-hidden="true">{highlight(file.content)}{'\n'}</pre>
            <textarea ref={edit} aria-label={'Edit ' + active} spellCheck="false" value={file.content} wrap={wrap ? 'soft' : 'off'} onChange={e => update(e.target.value)} onKeyDown={keydown} onScroll={syncScroll}/>
          </div>
        </div> : <div className="ws-empty">Open a file from the explorer to begin.</div>}
        <div className="ws-status"><span>{file ? language(active) : 'No file open'}</span><span>In-memory draft</span><button onClick={() => setSize(s => Math.max(10,s-1))}>A−</button><button onClick={() => setSize(s => Math.min(24,s+1))}>A+</button><button onClick={() => setWrap(!wrap)}>Wrap {wrap ? 'on' : 'off'}</button><button onClick={() => setLight(!light)}>Theme</button></div>
        <div className="ws-bottom"><div><strong>Checkpoints</strong><p>Save a session snapshot before making changes.</p></div><button onClick={checkpoint}>Save checkpoint</button>
          {checkpoints.slice(0,5).map((c,i) => <button key={i} onClick={() => setDialog({type:'restore', index:i})}>Restore {new Date(c.date).toLocaleTimeString()}</button>)}
        </div>
      </section>
    </div>
    {notice && <div className="ws-notice" role="status">{notice}<button onClick={() => setNotice('')}>×</button></div>}
    {dialog && <div className="ws-modal-back"><form className="ws-modal" onSubmit={perform}>
      <h2>{({file:'New file',folder:'New folder',rename:'Rename',delete:'Delete item',actions:name(dialog.path || ''),restore:'Restore checkpoint'})[dialog.type]}</h2>
      {dialog.type === 'actions' ? <div className="ws-dialog-actions"><button type="button" onClick={() => show('rename',dialog.path)}>Rename</button><button type="button" onClick={() => show('delete',dialog.path)}>Delete</button></div>
      : dialog.type === 'restore' ? <><p>Restore this snapshot? The current state will be saved as a checkpoint.</p><button type="button" onClick={() => restore(dialog.index)}>Restore</button></>
      : dialog.type === 'delete' ? <><p>Delete {dialog.path} and its contents?</p><button type="button" onClick={() => { const path = dialog.path, keep = p => p !== path && !p.startsWith(path + '/'); const next = tabs.filter(keep); setItems(v => v.filter(x => keep(x.path))); setTabs(next); if (!keep(active)) setActive(next[next.length-1] || ''); setFolder(''); setDialog(null); setNotice('Deleted.'); }}>Delete</button></>
      : <><input autoFocus value={input} onChange={e => setInput(e.target.value)} placeholder="Name"/><button type="submit">Save</button></>}
      <button type="button" onClick={() => {setDialog(null);setNotice('');}}>Cancel</button>
    </form></div>}
  </main>;
}


