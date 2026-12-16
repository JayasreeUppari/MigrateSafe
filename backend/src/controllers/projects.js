
const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

const ProjectRepository = require('../repositories/projects');
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');
const riskService = require('../services/riskService');

const router = express.Router();

// GET all projects belonging to the logged-in user
router.get('/', async (req, res) => {
  try {
    const projects = await ProjectRepository.findAll({
      userId: req.user.id
    });

    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE a project
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('sourceEnv').notEmpty().withMessage('sourceEnv is required'),
  body('targetEnv').notEmpty().withMessage('targetEnv is required'),
  body().custom(({ sourceEnv, targetEnv }) =>
    sourceEnv !== targetEnv
  ).withMessage('sourceEnv and targetEnv must differ'),
  validate,
], async (req, res) => {
  try {
    const { name, description, sourceEnv, targetEnv, status } = req.body;

    const project = await ProjectRepository.create({
      name,
      description,
      sourceEnv,
      targetEnv,
      status,
      userId: req.user.id
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE a project
router.put('/:id', [
  param('id').notEmpty(),
  validate,
], async (req, res) => {
  try {
    const id = req.params.id;

    const project = await ProjectRepository.findById(id, {
      userId: req.user.id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Only allow project fields to be updated.
    const { name, description, sourceEnv, targetEnv, status } = req.body;
    if (
      (sourceEnv !== undefined || targetEnv !== undefined) &&
      (sourceEnv ?? project.sourceEnv) ===
      (targetEnv ?? project.targetEnv)
    ) {
      return res.status(400).json({
        message: 'sourceEnv and targetEnv must differ'
      });
    }

    const updated = await ProjectRepository.update(id, {
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(sourceEnv !== undefined && { sourceEnv }),
    ...(targetEnv !== undefined && { targetEnv }),
    ...(status !== undefined && { status })
  });

  res.json(updated);
} catch (err) {
  res.status(500).json({ message: err.message });
}
});

// DELETE a project
router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], async (req, res) => {
  try {
    const id = req.params.id;

    const project = await ProjectRepository.findById(id, {
      userId: req.user.id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await ResourceRepository.deleteByProjectId(id);
    await DependencyRepository.deleteByProjectId(id);
    await ProjectRepository.delete(id);

    res.json({ id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PROJECT RISK ASSESSMENT
router.get('/:id/risk-assessment', [
  param('id').notEmpty(),
  validate,
], async (req, res, next) => {
  try {
    const id = req.params.id;

    const project = await ProjectRepository.findById(id, {
      userId: req.user.id
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const result = await riskService.run(id, req.user.id);

    if (!result) {
      return res.status(400).json({
        message: 'Add at least one resource before running an assessment'
      });
    }

    res.json(result);
  } catch (err) {
    const status = err.status || err.statusCode;

    if (status && status < 500) {
      return res.status(status).json({ message: err.message });
    }

    next(err);
  }
});

module.exports = router;
