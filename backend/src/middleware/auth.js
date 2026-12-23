import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/errors.js';

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.accessToken || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) throw new AppError('Authentication required', 401);
  let decoded;
  try { decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET); }
  catch { throw new AppError('Invalid or expired token', 401); }
  const user = await User.findById(decoded.sub).select('-passwordHash');
  if (!user || user.status !== 'ACTIVE') throw new AppError('Account unavailable', 401);
  req.user = user; next();
});
export const allow = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return next(new AppError('Forbidden', 403));
  next();
};
