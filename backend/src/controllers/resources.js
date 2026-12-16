
const express = require('express');
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');
const ProjectRepository = require('../repositories/projects');

const router = express.Router();

router.get('/', [
  query('projectId').optional(),
  validate,
], async (req, res) => {
  try {
    const projectId = req.query.projectId;

    const resources = await ResourceRepository.findAll({
      projectId,
      userId: req.user.id
    });

    res.json(resources);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', [
  body('projectId').notEmpty().withMessage('projectId is required'),
  body('name').notEmpty().withMessage('Name is required'),
  body('environment').isIn(['production', 'staging', 'development']).withMessage('environment must be production|staging|development'),
  body('criticality').isIn(['low', 'medium', 'high', 'critical']).withMessage('criticality must be low|medium|high|critical'),
  validate,
], async (req, res) => {
  try {
    const { projectId, name, type, environment, criticality } = req.body;

    if (!(await ProjectRepository.findById(projectId, { userId: req.user.id }))) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const resource = await ResourceRepository.create({
      projectId,
      name,
      type,
      environment,
      criticality,
      userId: req.user.id
    });

    res.status(201).json(resource);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', [
  param('id').notEmpty(),
  validate,
], async (req, res) => {
  try {
    const id = req.params.id;

    const resource = await ResourceRepository.findById(id, {
      userId: req.user.id
    });

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    const { name, type, environment, criticality } = req.body;

    // Only send the fields that were provided, so the others are not overwritten.
    const changes = Object.fromEntries(
      Object.entries({ name, type, environment, criticality })
        .filter(([, value]) => value !== undefined)
    );
    const updated = await ResourceRepository.update(id, changes);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', [
  param('id').notEmpty(),
  validate,
], async (req, res) => {
  try {
    const id = req.params.id;

    const resource = await ResourceRepository.findById(id, {
      userId: req.user.id
    });

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    await DependencyRepository.deleteByResourceId(id);
    await ResourceRepository.delete(id);

    res.json({ id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
