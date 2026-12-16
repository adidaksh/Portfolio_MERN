import { useState } from 'react';
import { api } from './api.js';

const empty = { name: '', email: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [state, setState] = useState({ busy: false, msg: '', ok: false });
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function send(e) {
    e.preventDefault();
    setState({ busy: true, msg: '', ok: false });
    try {
      await api('/contact', { method: 'POST', body: form });
      setForm(empty);
      setState({ busy: false, msg: 'Thank You For Messaging Me.', ok: true });
    } catch (err) {
      setState({ busy: false, msg: err.message, ok: false });
    }
  }

  return (
    <section id="contact" className="reveal">
      <h2>Let's build something</h2>
      <form onSubmit={send}>
        <input name="name" placeholder="Aapka naam" aria-label="Naam" value={form.name} onChange={change} required maxLength={80} />
        <input name="email" type="email" placeholder="Email" aria-label="Email" value={form.email} onChange={change} required maxLength={120} />
        <textarea name="message" rows="5" placeholder="Aapka message" aria-label="Message" value={form.message} onChange={change} required maxLength={2000} />
        <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={change} />
        <button className="btn" disabled={state.busy}>{state.busy ? 'Bhej raha hoon...' : 'Send message'}</button>
        <p role="status" className={state.ok ? 'ok' : 'err'}>{state.msg}</p>
      </form>
    </section>
  );
}
