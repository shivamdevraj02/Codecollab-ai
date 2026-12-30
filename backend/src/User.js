import mongoose from 'mongoose';
export default mongoose.model('User', new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 80 },
  username: { type: String, required: true, unique: true, lowercase: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  tokenVersion: { type: Number, default: 0, select: false }
}, { timestamps: true }));
