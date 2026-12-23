import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['CUSTOMER','PROVIDER','ADMIN','SUPPORT'], default: 'CUSTOMER' },
  status: { type: String, enum: ['ACTIVE','SUSPENDED'], default: 'ACTIVE' }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
