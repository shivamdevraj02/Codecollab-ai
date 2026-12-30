import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from './User.js';
const r = Router();
const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = fn => (req, res, next) => fn(req, res).catch(next);
const opts = () => { const prod = process.env.NODE_ENV === 'production';
  return { httpOnly: true, secure: prod, sameSite: prod ? 'none' : 'lax', path: '/api' }; };
const view = u => ({ id: u.id, fullName: u.fullName, username: u.username, email: u.email });
function send(res, u, status = 200) {
  res.cookie('access', jwt.sign({ id: u.id, v: u.tokenVersion }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' }), { ...opts(), maxAge: 15 * 60e3 });
  res.cookie('refresh', jwt.sign({ id: u.id, v: u.tokenVersion }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' }), { ...opts(), maxAge: 7 * 864e5 });
  res.status(status).json({ success: true, data: view(u) });
}
async function fromCookie(req, name, secret) {
  let p; try { p = jwt.verify(req.cookies[name], secret); } catch { throw fail(401, 'Please log in'); }
  const u = await User.findById(p.id).select('+tokenVersion');
  if (!u || u.tokenVersion !== p.v) throw fail(401, 'Please log in');
  return u;
}
r.post('/register', wrap(async (req, res) => {
  const { fullName, username, email, password, confirmPassword } = req.body;
  if ([fullName, username, email, password].some(x => typeof x !== 'string' || !x.trim())) throw fail(400, 'All fields are required');
  if (fullName.length > 80) throw fail(400, 'Full name is too long');
  if (!/^\w{3,30}$/.test(username)) throw fail(400, 'Username: 3-30 letters, numbers or underscores');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw fail(400, 'Enter a valid email');
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/.test(password)) throw fail(400, 'Password needs 8+ characters with upper, lower and a number');
  if (password !== confirmPassword) throw fail(400, 'Passwords do not match');
  send(res, await User.create({ fullName, username, email, password: await bcrypt.hash(password, 12) }), 201);
}));
r.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw fail(400, 'Email and password are required');
  const u = await User.findOne({ email: email.toLowerCase() }).select('+password +tokenVersion');
  if (!u || !await bcrypt.compare(password, u.password)) throw fail(401, 'Wrong email or password');
  send(res, u);
}));
r.post('/refresh', wrap(async (req, res) => send(res, await fromCookie(req, 'refresh', process.env.JWT_REFRESH_SECRET))));
r.get('/me', wrap(async (req, res) => res.json({ success: true, data: view(await fromCookie(req, 'access', process.env.JWT_ACCESS_SECRET)) })));
r.post('/logout', wrap(async (req, res) => {
  try { const u = await fromCookie(req, 'refresh', process.env.JWT_REFRESH_SECRET); u.tokenVersion++; await u.save(); }
  catch (e) { if (e.status !== 401) throw e; }
  res.clearCookie('access', opts()).clearCookie('refresh', opts()).json({ success: true });
}));
export default r;
