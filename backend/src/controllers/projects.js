const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const ProjectRepository = require('../repositories/projects');
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');

const router = express.Router();

router.get('/', (req, res) => {
  const projects = ProjectRepository.findAll({ userId: req.user.id });
  res.json(projects);
});

router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('sourceEnv').notEmpty().withMessage('sourceEnv is required'),
  body('targetEnv').notEmpty().withMessage('targetEnv is required'),
  body().custom(({ sourceEnv, targetEnv }) => sourceEnv !== targetEnv).withMessage('sourceEnv and targetEnv must differ'),
  validate,
], (req, res) => {
  const { name, description, sourceEnv, targetEnv, status } = req.body;
  const project = ProjectRepository.create({
    name,
    description,
    sourceEnv,
    targetEnv,
    status,
    userId: req.user.id,
  });
  res.status(201).json(project);
});

router.put('/:id', [
  param('id').notEmpty(),
  validate,
], (req, res) => {
  const id = req.params.id;
  const project = ProjectRepository.findById(id, { userId: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  const updated = ProjectRepository.update(id, req.body);
  res.json(updated);
});

router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], (req, res) => {
  const id = req.params.id;
  const project = ProjectRepository.findById(id, { userId: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found' });
  ResourceRepository.deleteByProjectId(id);
  DependencyRepository.deleteByProjectId(id);
  ProjectRepository.delete(id);
  res.json({ id });
});

const riskService = require('../services/riskService');

router.get('/:id/risk-assessment', [
  param('id').notEmpty(),
  validate,
], (req, res, next) => {
  const id = req.params.id;
  const project = ProjectRepository.findById(id, { userId: req.user.id });
  if (!project) return res.status(404).json({ message: 'Project not found' });

  try {
    const result = riskService.run(id, req.user.id);
    if (!result) {
      return res.status(400).json({ message: 'Add at least one resource before running an assessment' });
    }
    res.json(result);
  } catch (err) {
    const status = err.status || err.statusCode;
    if (status && status < 500) return res.status(status).json({ message: err.message });
    next(err);
  }
});

module.exports = router;
