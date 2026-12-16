/**
 * Central error handler. Never leaks stack traces.
 * 5xx responses get a generic message; client errors keep their message.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  // eslint-disable-next-line no-console
  console.error(err);
  const status = (err && (err.status || err.statusCode)) || 500;
  const message = status >= 500 ? 'Internal server error' : err.message || 'Something went wrong';
  return res.status(status).json({ message });
}

module.exports = errorHandler;
