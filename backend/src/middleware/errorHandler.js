function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload in request body.' });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'Internal server error. Please try again later.'
      : err.message || 'Request failed.';

  if (process.env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error('[API Error]', err);
  }

  return res.status(statusCode).json({
    error: message,
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
