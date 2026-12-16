/**
 * Central error handler. Never leaks stack traces.
 * 5xx responses get a generic message; client errors keep their message.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }

  let status = (err && (err.status || err.statusCode)) || 500;
  let message = err && err.message;

  // Mongoose schema validation failed (required field, enum, maxlength...)
  if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(' ');
  }
  // Malformed ObjectId in a URL, e.g. /projects/abc
  else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id.';
  }
  // Duplicate key: unique email, or a repeated dependency
  else if (err.code === 11000) {
    status = 409;
    message = err.keyPattern && err.keyPattern.email
      ? 'An account with this email already exists.'
      : 'This item already exists.';
  }
  // Bad or expired JWT, if jsonwebtoken errors reach this handler
  else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Your session has expired. Log in again.';
  }

  if (status >= 500) {
    // eslint-disable-next-line no-console
    console.error(err);
    message = 'Internal server error';
  }
  return res.status(status).json({ message: message || 'Something went wrong' });
}

module.exports = errorHandler;