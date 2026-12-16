import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Project, Message, Stat } from './models.js';
import { seed } from './seed.js';

const { MONGO_URI, ADMIN_PASSWORD, JWT_SECRET, PORT = 5000, SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
if (!MONGO_URI || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8 || !JWT_SECRET || JWT_SECRET.length < 32) {
  console.error('server/.env check karo: MONGO_URI, ADMIN_PASSWORD (8+), JWT_SECRET (32+) zaroori hain.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: { directives: { imgSrc: ["'self'", 'data:', 'https:'] } } }));
app.use(express.json({ limit: '20kb' }));

const limit = (max, minutes) => rateLimit({ windowMs: minutes * 60000, limit: max, message: { error: 'Bahut zyada try ho gaye, thodi der baad aao.' } });
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const hash = s => crypto.createHash('sha256').update(String(s)).digest();
const auth = (req, res, next) => {
  try { jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Login karo' }); }
};
const fields = ['title', 'summary', 'problem', 'work', 'challenge', 'tech', 'flow', 'image', 'live', 'github', 'order'];
const pick = body => Object.fromEntries(fields.filter(f => body?.[f] !== undefined).map(f => [f, body[f]]));
const mailer = SMTP_USER && SMTP_PASS ? nodemailer.createTransport({ service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } }) : null;

app.get('/api/projects', wrap(async (req, res) => res.json(await Project.find().sort({ order: 1, createdAt: -1 }))));

app.post('/api/contact', limit(5, 15), wrap(async (req, res) => {
  const { name, email, message, website } = req.body || {};
  if (website) return res.status(201).json({ ok: true });
  if (![name, email, message].every(v => typeof v === 'string' && v.trim())) return res.status(400).json({ error: 'Teeno field bharo' });
  const saved = await Message.create({ name, email, message });
  mailer?.sendMail({ from: SMTP_USER, to: MAIL_TO || SMTP_USER, replyTo: saved.email, subject: 'Portfolio: naya message', text: `${saved.name} <${saved.email}>\n\n${saved.message}` })
    .catch(e => console.error('Email nahi gaya:', e.message));
  res.status(201).json({ ok: true });
}));

app.post('/api/visit', limit(30, 15), wrap(async (req, res) => {
  await Stat.updateOne({ key: 'visits' }, { $inc: { count: 1 } }, { upsert: true });
  res.json({ ok: true });
}));

app.post('/api/admin/login', limit(8, 15), (req, res) => {
  if (!crypto.timingSafeEqual(hash(req.body?.password), hash(ADMIN_PASSWORD))) return res.status(401).json({ error: 'Galat password' });
  res.json({ token: jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '8h' }) });
});

app.get('/api/admin/overview', auth, wrap(async (req, res) => res.json({
  visits: (await Stat.findOne({ key: 'visits' }))?.count || 0,
  messages: await Message.find().sort({ createdAt: -1 }).limit(100)
})));
app.post('/api/admin/projects', auth, wrap(async (req, res) => res.status(201).json(await Project.create(pick(req.body)))));
app.put('/api/admin/projects/:id', auth, wrap(async (req, res) => {
  const p = await Project.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  p ? res.json(p) : res.status(404).json({ error: 'Project nahi mila' });
}));
app.delete('/api/admin/projects/:id', auth, wrap(async (req, res) => { await Project.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));
app.delete('/api/admin/messages/:id', auth, wrap(async (req, res) => { await Message.findByIdAndDelete(req.params.id); res.json({ ok: true }); }));

app.use('/api', (req, res) => res.status(404).json({ error: 'API route nahi mila' }));

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, req, res, next) => {
  const bad = err.name === 'ValidationError' || err.name === 'CastError' || err.status === 400;
  if (!bad) console.error(err);
  res.status(bad ? 400 : 500).json({ error: bad ? err.message : 'Server error' });
});

await mongoose.connect(MONGO_URI);
await seed();
app.listen(PORT, () => console.log(`Server chal raha hai: http://localhost:${PORT}`));
