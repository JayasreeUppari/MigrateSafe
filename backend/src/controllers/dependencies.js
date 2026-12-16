const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const DependencyRepository = require('../repositories/dependencies');
const ResourceRepository = require('../repositories/resources');

const router = express.Router();

router.get('/', [
  query('projectId').optional(),
  validate,
], async (req, res) => {
  const projectId = req.query.projectId;
  const dependencies = await DependencyRepository.findAll({ projectId, userId: req.user.id });
  res.json(dependencies);
});

router.post('/', [
  body('projectId').notEmpty().withMessage('projectId is required'),
  body('sourceId').notEmpty().withMessage('sourceId is required'),
  body('targetId').notEmpty().withMessage('targetId is required'),
  body().custom(({ sourceId, targetId }) => sourceId !== targetId).withMessage('sourceId and targetId must be different resources'),
  validate,
], async (req, res) => {
  const { projectId, sourceId, targetId, type } = req.body;
  const src = await ResourceRepository.findById(sourceId, { projectId, userId: req.user.id });
  const tgt = await ResourceRepository.findById(targetId, { projectId, userId: req.user.id });
  if (!src) return res.status(400).json({ message: 'sourceId is not a resource in this project' });
  if (!tgt) return res.status(400).json({ message: 'targetId is not a resource in this project' });
  const existing = await DependencyRepository.findAll({ projectId });
  const exists = existing.some(
    (d) => String(d.sourceId) === sourceId && String(d.targetId) === targetId
  );
  if (exists) return res.status(409).json({ message: 'Duplicate dependency' });
  const dep = await DependencyRepository.create({ projectId, sourceId, targetId, type, userId: req.user.id });
  res.status(201).json(dep);
});

router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], async (req, res) => {
  const id = req.params.id;
  const dep = await DependencyRepository.findById(id, { userId: req.user.id });
  if (!dep) return res.status(404).json({ message: 'Dependency not found' });
  await DependencyRepository.delete(id);
  res.json({ id });
});

module.exports = router;
