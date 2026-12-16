import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

const empty = { title: '', summary: '', problem: '', work: '', challenge: '', tech: '', flow: '', image: '', live: '', github: '', order: 0 };
const labels = { title: 'Title *', summary: 'Chhota summary *', problem: 'Problem', work: 'Maine kya kiya', challenge: 'Sabse mushkil hissa', tech: 'Tech (comma se alag)', flow: 'Flow steps (comma se alag)', image: 'Screenshot link (https)', live: 'Live link', github: 'GitHub link', order: 'Order (chhota pehle)' };
const list = s => s.split(',').map(v => v.trim()).filter(Boolean);

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('token') || '');
  const [password, setPassword] = useState('');
  const [data, setData] = useState({ visits: 0, messages: [] });
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(empty);
  const [id, setId] = useState(null);
  const [error, setError] = useState('');

  const logout = () => { sessionStorage.removeItem('token'); setToken(''); };
  const fail = e => { setError(e.message); if (e.status === 401) logout(); };
  const load = useCallback(async () => {
    try {
      setData(await api('/admin/overview', { token }));
      setProjects(await api('/projects'));
    } catch (e) { fail(e); }
  }, [token]);
  useEffect(() => { if (token) load(); }, [token, load]);

  async function login(e) {
    e.preventDefault(); setError('');
    try {
      const r = await api('/admin/login', { method: 'POST', body: { password } });
      sessionStorage.setItem('token', r.token); setToken(r.token); setPassword('');
    } catch (err) { setError(err.message); }
  }
  async function save(e) {
    e.preventDefault(); setError('');
    try {
      await api('/admin/projects' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', token, body: { ...form, tech: list(form.tech), flow: list(form.flow), order: Number(form.order) } });
      setForm(empty); setId(null); load();
    } catch (err) { fail(err); }
  }
  const edit = p => {
    setId(p._id);
    setForm(Object.fromEntries(Object.keys(empty).map(k => [k, Array.isArray(p[k]) ? p[k].join(', ') : p[k] ?? empty[k]])));
    scrollTo(0, 0);
  };
  const remove = async (kind, itemId) => {
    if (!confirm('Pakka delete karna hai?')) return;
    try { await api(`/admin/${kind}/${itemId}`, { method: 'DELETE', token }); load(); } catch (e) { fail(e); }
  };

  if (!token) return (
    <main className="admin">
      <h2>Admin login</h2>
      <form onSubmit={login}>
        <input type="password" placeholder="Password" aria-label="Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="btn">Login</button>
        <p className="err">{error}</p>
      </form>
    </main>
  );

  return (
    <main className="admin">
      <div className="row"><a className="btn" href="/">Website dekho</a><button className="btn pink" onClick={logout}>Logout</button></div>
      <h2>Total visits: {data.visits}</h2>
      <h2>{id ? 'Project edit karo' : 'Naya project'}</h2>
      <form onSubmit={save}>
        {Object.keys(empty).map(k => (
          <label key={k}>{labels[k]}
            {['problem', 'work', 'challenge'].includes(k)
              ? <textarea rows="3" value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} />
              : <input type={k === 'order' ? 'number' : 'text'} value={form[k]} required={k === 'title' || k === 'summary'} onChange={e => setForm({ ...form, [k]: e.target.value })} />}
          </label>))}
        <div className="row">
          <button className="btn">Save</button>
          {id && <button type="button" className="btn pink" onClick={() => { setId(null); setForm(empty); }}>Cancel</button>}
        </div>
        <p className="err">{error}</p>
      </form>

      <h2>Projects</h2>
      {projects.map(p => <div className="item" key={p._id}><b>{p.title}</b><span><button onClick={() => edit(p)}>Edit</button><button onClick={() => remove('projects', p._id)}>Delete</button></span></div>)}

      <h2>Messages ({data.messages.length})</h2>
      {data.messages.map(m => (
        <div className="item" key={m._id}>
          <div><b>{m.name}</b> · <a href={`mailto:${m.email}`}>{m.email}</a><p>{m.message}</p><small>{new Date(m.createdAt).toLocaleString()}</small></div>
          <button onClick={() => remove('messages', m._id)}>Delete</button>
        </div>))}
    </main>
  );
}
