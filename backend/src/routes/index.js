const { Router } = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const authRoutes = require('./auth');
const projectRoutes = require('../controllers/projects');
const resourceRoutes = require('../controllers/resources');
const dependencyRoutes = require('../controllers/dependencies');
const suggestRoutes = require('../controllers/suggestDependencies');

const router = Router();

const suggestLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: (req) => String(req.user.id),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Try again in a minute.' },
});

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/projects/:id/suggest-dependencies', auth, suggestLimiter, suggestRoutes);
router.use('/projects', auth, projectRoutes);
router.use('/resources', auth, resourceRoutes);
router.use('/dependencies', auth, dependencyRoutes);

module.exports = router;