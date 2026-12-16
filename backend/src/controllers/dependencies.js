const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const DependencyRepository = require('../repositories/dependencies');
const ResourceRepository = require('../repositories/resources');

const router = express.Router();

router.get('/', [
  query('projectId').optional(),
  validate,
], (req, res) => {
  const projectId = req.query.projectId;
  const dependencies = DependencyRepository.findAll({ projectId, userId: req.user.id });
  res.json(dependencies);
});

router.post('/', [
  body('projectId').notEmpty().withMessage('projectId is required'),
  body('sourceId').notEmpty().withMessage('sourceId is required'),
  body('targetId').notEmpty().withMessage('targetId is required'),
  body().custom(({ sourceId, targetId }) => sourceId !== targetId).withMessage('sourceId and targetId must be different resources'),
  validate,
], (req, res) => {
  const { projectId, sourceId, targetId, type } = req.body;
  const src = ResourceRepository.findById(sourceId, { projectId, userId: req.user.id });
  const tgt = ResourceRepository.findById(targetId, { projectId, userId: req.user.id });
  if (!src) return res.status(400).json({ message: 'sourceId is not a resource in this project' });
  if (!tgt) return res.status(400).json({ message: 'targetId is not a resource in this project' });
  const exists = DependencyRepository.findAll({ projectId }).some(
    (d) => d.sourceId === sourceId && d.targetId === targetId
  );
  if (exists) return res.status(409).json({ message: 'Duplicate dependency' });
  const dep = DependencyRepository.create({ projectId, sourceId, targetId, type, userId: req.user.id });
  res.status(201).json(dep);
});

router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], (req, res) => {
  const id = req.params.id;
  const dep = DependencyRepository.findById(id, { userId: req.user.id });
  if (!dep) return res.status(404).json({ message: 'Dependency not found' });
  DependencyRepository.delete(id);
  res.json({ id });
});

module.exports = router;
