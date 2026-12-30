import mongoose from 'mongoose';
import { createApp } from './app.js';
for (const k of ['MONGO_URI','JWT_ACCESS_SECRET','JWT_REFRESH_SECRET','FRONTEND_URL'])
  if (!process.env[k]) throw new Error(`Missing environment variable ${k}`);
await mongoose.connect(process.env.MONGO_URI);
createApp().listen(process.env.PORT || 5000, () => console.log('API ready'));
