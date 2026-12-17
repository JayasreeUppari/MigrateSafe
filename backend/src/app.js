const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const { CLIENT_ORIGIN } = require('./config/env');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '100kb' }));

// Global auth rate limit (existing)
app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Try again in a few minutes.' },
}));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', routes); // routes includes auth, projects, resources, dependencies, and suggest-dependencies

app.use((req, res) => res.status(404).json({ message: 'Not found' })); // 404 first
app.use(errorHandler); // error handler last

module.exports = app;