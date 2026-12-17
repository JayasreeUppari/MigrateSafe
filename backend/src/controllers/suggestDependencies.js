const express = require('express');
const { param } = require('express-validator');
const validate = require('../middleware/validate');
const ProjectRepository = require('../repositories/projects');
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');
const { chatJson } = require('../services/groq');

const router = express.Router({ mergeParams: true });
const TYPES = ['connects to', 'reads from', 'writes to', 'authenticates with', 'runs on'];

const systemPrompt = `You are a cloud migration analyst. Infer likely dependencies between the listed resources from names and types only. Respond with JSON only in the form {"suggestions":[{"sourceId","targetId","type","reason"}]}. "sourceId" depends on "targetId". Use only the given ids. Fewer, confident links are better than many guesses. Allowed types: ${TYPES.join(', ')}.`;

router.post('/', [
  param('id').isMongoId().withMessage('Invalid project id'),
  validate,
], async (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  if (!(await ProjectRepository.findById(projectId, { userId }))) {
    return res.status(404).json({ message: 'Project not found' });
  }

  const resources = await ResourceRepository.findAll({ projectId, userId });
  if (resources.length < 2) {
    return res.status(400).json({ message: 'Add at least two resources before detecting dependencies' });
  }

  const saved = await DependencyRepository.findAll({ projectId, userId });
  const seen = new Set(saved.map((d) => `${d.sourceId}:${d.targetId}`));
  const ids = new Set(resources.map((r) => r.id));
  const list = resources.map((r) => ({
    id: r.id, name: r.name, type: r.type,
    environment: r.environment, criticality: r.criticality,
  }));

  try {
    const result = await chatJson({ system: systemPrompt, user: JSON.stringify(list) });
    const items = Array.isArray(result?.suggestions) ? result.suggestions : [];
    const suggestions = [];

    for (const s of items) {
      const key = `${s?.sourceId}:${s?.targetId}`;
      if (!ids.has(s?.sourceId) || !ids.has(s?.targetId) || s.sourceId === s.targetId) continue;
      if (!TYPES.includes(s.type) || typeof s.reason !== 'string' || !s.reason.trim()) continue;
      if (seen.has(key)) continue;
      seen.add(key);
      suggestions.push({ sourceId: s.sourceId, targetId: s.targetId, type: s.type, reason: s.reason.trim() });
      if (suggestions.length === 20) break;
    }

    res.json({ suggestions });
  } catch (err) {
    if (!err.status) throw err;
    res.status(err.status).json({ message: err.message });
  }
});

module.exports = router;