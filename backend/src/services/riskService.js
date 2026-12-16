const ResourceRepository = require('../repositories/resources');
const DependencyRepository = require('../repositories/dependencies');

/**
 * Risk assessment — ported from frontend/src/services/mockService.js
 * (mockRisk.run). Rules:
 *
 *   - shared dependency: resource that 2+ others depend on → medium,
 *     high if 3+. Title: "X is a shared dependency"
 *   - critical resource in production → high
 *   - circular dependency (A→B and B→A) → high
 *   - resources with no dependencies → one low finding listing them
 *   - Weights high=25, medium=12, low=4; score capped at 100.
 *   - level: >=60 high, >=30 medium, else low.
 *
 * Takes (projectId, userId) so scoping stays in the repository filter.
 * Returns null when the project has no resources (caller returns 400).
 */
function run(projectId, userId) {
  const resources = ResourceRepository.findAll({ projectId, userId });
  if (!resources.length) return null;

  const dependencies = DependencyRepository.findAll({ projectId, userId });
  const name = (id) => (resources.find((r) => r.id === id) || { name: 'Unknown' }).name;
  const findings = [];

  // Dependents count per target resource
  const dependents = {};
  dependencies.forEach((d) => {
    dependents[d.targetId] = (dependents[d.targetId] || 0) + 1;
  });

  resources.forEach((r) => {
    const n = dependents[r.id] || 0;
    if (n >= 2) {
      findings.push({
        id: 'spof-' + r.id,
        severity: n >= 3 ? 'high' : 'medium',
        title: `${r.name} is a shared dependency`,
        detail: `${n} resources depend on it. Migrate it first and test failover.`,
      });
    }
    if (r.criticality === 'critical' && r.environment === 'production') {
      findings.push({
        id: 'crit-' + r.id,
        severity: 'high',
        title: `${r.name} is critical in production`,
        detail: 'Plan a rollback path and a maintenance window before moving it.',
      });
    }
  });

  dependencies.forEach((d) => {
    if (dependencies.some((e) => e.sourceId === d.targetId && e.targetId === d.sourceId)) {
      findings.push({
        id: 'cyc-' + d.id,
        severity: 'high',
        title: `Circular dependency: ${name(d.sourceId)} and ${name(d.targetId)}`,
        detail: 'Neither can be migrated first. Break the cycle before migrating.',
      });
    }
  });

  const isolated = resources.filter(
    (r) => !dependencies.some((d) => d.sourceId === r.id || d.targetId === r.id)
  );
  if (isolated.length) {
    findings.push({
      id: 'iso',
      severity: 'low',
      title: `${isolated.length} resource(s) have no mapped dependencies`,
      detail: isolated.map((r) => r.name).join(', ') + '. Confirm nothing relies on them.',
    });
  }

  const weights = { high: 25, medium: 12, low: 4 };
  const score = Math.min(100, findings.reduce((s, f) => s + weights[f.severity], 0));
  const level = score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low';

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
