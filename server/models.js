import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const text = (max, required = false) => ({ type: String, trim: true, maxlength: max, required, default: required ? undefined : '' });
const link = { type: String, trim: true, default: '', validate: { validator: v => !v || /^https?:\/\//i.test(v), message: 'Link http:// ya https:// se shuru hona chahiye' } };

export const Project = model('Project', new Schema({
  title: text(100, true), summary: text(300, true), problem: text(1000), work: text(1000), challenge: text(1000),
  tech: [{ type: String, trim: true, maxlength: 30 }],
  flow: [{ type: String, trim: true, maxlength: 40 }],
  image: link, live: link, github: link,
  order: { type: Number, default: 0 }
}, { timestamps: true }));

export const Message = model('Message', new Schema({
  name: text(80, true),
  email: { ...text(120, true), match: [/^\S+@\S+\.\S+$/, 'Email sahi nahi hai'] },
  message: text(2000, true)
}, { timestamps: true }));

export const Stat = model('Stat', new Schema({ key: { type: String, unique: true }, count: { type: Number, default: 0 } }));
