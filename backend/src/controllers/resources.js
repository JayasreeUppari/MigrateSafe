const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');

const router = express.Router();

router.get('/', [
  query('projectId').optional(),
  validate,
], (req, res) => {
  const projectId = req.query.projectId;
  const resources = ResourceRepository.findAll({ projectId, userId: req.user.id });
  res.json(resources);
});

router.post('/', [
  body('projectId').notEmpty().withMessage('projectId is required'),
  body('name').notEmpty().withMessage('Name is required'),
  body('environment').isIn(['production', 'staging', 'development']).withMessage('environment must be production|staging|development'),
  body('criticality').isIn(['low', 'medium', 'high', 'critical']).withMessage('criticality must be low|medium|high|critical'),
  validate,
], (req, res) => {
  const { projectId, name, type, environment, criticality } = req.body;
  const resource = ResourceRepository.create({ projectId, name, type, environment, criticality, userId: req.user.id });
  res.status(201).json(resource);
});

router.put('/:id', [
  param('id').notEmpty(),
  validate,
], (req, res) => {
  const id = req.params.id;
  const resource = ResourceRepository.findById(id, { userId: req.user.id });
  if (!resource) return res.status(404).json({ message: 'Resource not found' });
  const updated = ResourceRepository.update(id, req.body);
  res.json(updated);
});

router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], (req, res) => {
  const id = req.params.id;
  const resource = ResourceRepository.findById(id, { userId: req.user.id });
  if (!resource) return res.status(404).json({ message: 'Resource not found' });
  DependencyRepository.deleteByResourceId(id);
  ResourceRepository.delete(id);
  res.json({ id });
});

module.exports = router;
