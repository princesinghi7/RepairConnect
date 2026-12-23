export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || (err.name === 'ValidationError' ? 400 : err.name === 'MongoServerError' ? 503 : 500);
  // Keep useful, safe diagnostics in development so server-side failures are actionable.
  if (process.env.NODE_ENV !== 'production') {
    console.error(`[API ${status}] ${req.method} ${req.originalUrl}`, err.stack || err);
  }
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'The server could not complete this request. Please try again later.'
    : (err.message || 'Internal server error');
  res.status(status).json({ success: false, message, ...(process.env.NODE_ENV !== 'production' ? { code: err.code || err.name || 'SERVER_ERROR' } : {}) });
}
