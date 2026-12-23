export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message); this.statusCode = statusCode; this.isOperational = true;
  }
}
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export const send = (res, data, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, message, data, pagination: null });
