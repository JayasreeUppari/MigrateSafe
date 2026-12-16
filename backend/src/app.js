const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { PORT, CLIENT_ORIGIN } = require('./config/env');

const app = express();
const routes = require('./routes');

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(helmet());
app.use(express.json());
app.use('/api', routes);


// Central error handler (must be last middleware)
app.use(errorHandler);

function errorHandler(err, req, res, next) {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body' });
  }
  console.error(err);
  const status = (err && (err.status || err.statusCode)) || 500;
  const message = status >= 500 ? 'Internal server error' : err.message || 'Something went wrong';
  return res.status(status).json({ message });
}

// 404 handler (must be last)
app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
})

module.exports = app;
