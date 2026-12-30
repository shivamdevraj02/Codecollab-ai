import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookies from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import auth from './auth.js';
export function createApp() {
  const app = express(), origin = process.env.FRONTEND_URL;
  app.set('trust proxy', 1);
  app.use(helmet(), cors({ origin, credentials: true }), express.json({ limit: '20kb' }), cookies());
  // CSRF: state-changing requests must come from our frontend
  app.use((req, res, next) => req.method === 'GET' || req.get('origin') === origin
    ? next() : res.status(403).json({ success: false, message: 'Origin not allowed' }));
  app.use('/api/auth', rateLimit({ windowMs: 15 * 60e3, limit: 100 }), auth);
  app.use((req, res) => res.status(404).json({ success: false, message: 'Not found' }));
  app.use((err, req, res, next) => {
    const dup = err.code === 11000, status = dup ? 409 : err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ success: false, message: dup ? 'Email or username already in use'
      : status === 500 ? 'Something went wrong' : err.message });
  });
  return app;
}
