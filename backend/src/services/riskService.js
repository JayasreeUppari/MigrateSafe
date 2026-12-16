
const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');

/**
 * Risk assessment for a project.
 * Uses MongoDB repositories through async/await.
 */
async function run(projectId, userId) {
  const resources = await ResourceRepository.findAll({
    projectId,
    userId
  });

  if (!resources.length) return null;

  const dependencies = await DependencyRepository.findAll({
    projectId,
    userId
  });

  // Convert ObjectIds to strings for consistent comparisons.
  const getId = (doc) => String(doc._id || doc.id);
  const name = (id) => {
    const resource = resources.find((r) => getId(r) === String(id));
    return resource ? resource.name : 'Unknown';
  };

  const findings = [];

  // Dependents count per target resource
  const dependents = {};

  dependencies.forEach((d) => {
    const targetId = String(d.targetId);
    dependents[targetId] = (dependents[targetId] || 0) + 1;
  });

  resources.forEach((r) => {
    const resourceId = getId(r);
    const n = dependents[resourceId] || 0;

    if (n >= 2) {
      findings.push({
        id: 'spof-' + resourceId,
        severity: n >= 3 ? 'high' : 'medium',
        title: `${r.name} is a shared dependency`,
        detail: `${n} resources depend on it. Migrate it first and test failover.`,
      });
    }

    if (
      r.criticality === 'critical' &&
      r.environment === 'production'
    ) {
      findings.push({
        id: 'crit-' + resourceId,
        severity: 'high',
        title: `${r.name} is critical in production`,
        detail: 'Plan a rollback path and a maintenance window before moving it.',
      });
    }
  });

  // Circular dependency detection
  dependencies.forEach((d) => {
    const sourceId = String(d.sourceId);
    const targetId = String(d.targetId);

    if (
      dependencies.some(
        (e) =>
          String(e.sourceId) === targetId &&
          String(e.targetId) === sourceId
      )
    ) {
      findings.push({
        id: 'cyc-' + getId(d),
        severity: 'high',
        title: `Circular dependency: ${name(sourceId)} and ${name(targetId)}`,
        detail: 'Neither can be migrated first. Break the cycle before migrating.',
      });
    }
  });

  // Resources without mapped dependencies
  const isolated = resources.filter((r) => {
    const resourceId = getId(r);

    return !dependencies.some(
      (d) =>
        String(d.sourceId) === resourceId ||
        String(d.targetId) === resourceId
    );
  });

  if (isolated.length) {
    findings.push({
      id: 'iso',
      severity: 'low',
      title: `${isolated.length} resource(s) have no mapped dependencies`,
      detail:
        isolated.map((r) => r.name).join(', ') +
        '. Confirm nothing relies on them.',
    });
  }

  const weights = { high: 25, medium: 12, low: 4 };

  const score = Math.min(
    100,
    findings.reduce((s, f) => s + weights[f.severity], 0)
  );

  const level =
    score >= 60 ? 'high' :
    score >= 30 ? 'medium' :
    'low';

  return {
    projectId,
    score,
    level,
    resourceCount: resources.length,
    dependencyCount: dependencies.length,
    findings,
    assessedAt: new Date().toISOString(),
  };
}

module.exports = { run };
