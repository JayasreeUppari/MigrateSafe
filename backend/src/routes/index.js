const { Router } = require('express');
const auth = require('../middleware/auth');
const authRoutes = require('./auth');
const projectRoutes = require('../controllers/projects');
const resourceRoutes = require('../controllers/resources');
const dependencyRoutes = require('../controllers/dependencies');

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/projects', auth, projectRoutes);
router.use('/resources', auth, resourceRoutes);
router.use('/dependencies', auth, dependencyRoutes);

module.exports = router;