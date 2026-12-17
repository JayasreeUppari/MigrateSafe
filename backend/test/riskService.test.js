const test = require('node:test');
const assert = require('node:assert');
const { run } = require('../src/services/riskService.js');
const ResourceRepository = require('../src/repositories/resources');
const DependencyRepository = require('../src/repositories/dependencies');

// Global mock data for stubbed repositories
let mockResources = [];
let mockDependencies = [];

test.beforeEach(async () => {
  mockResources = [];
  mockDependencies = [];
  ResourceRepository.findAll = () => Promise.resolve(mockResources);
  DependencyRepository.findAll = () => Promise.resolve(mockDependencies);
});

test.afterEach(() => {
  mockResources = [];
  mockDependencies = [];
});

test('no resources returns null', async () => {
  const result = await run('proj1', 'user1');
  assert.strictEqual(result, null);
});

test('critical production resource gives a high finding', async () => {
  const resources = [
    { id: 'r1', name: 'CriticalDB', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString(), environment: 'production', criticality: 'critical' },
  ];
  mockResources = resources;

  const result = await run('proj1', 'user1');
  const highFindings = result.findings.filter(f => f.severity === 'high' && f.title.includes('critical in production'));
  assert.strictEqual(highFindings.length, 1);
});

test('isolated resources give one low finding', async () => {
  const resources = [
    { id: 'r1', name: 'R1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'r2', name: 'R2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resources;

  const result = await run('proj1', 'user1');
  const isoFindings = result.findings.filter(f => f.id === 'iso');
  assert.strictEqual(isoFindings.length, 1);
  assert.strictEqual(isoFindings[0].severity, 'low');
  const detailWords = isoFindings[0].detail.split(' ');
  assert.ok(isoFindings[0].detail.includes('R1'));
  assert.ok(isoFindings[0].detail.includes('R2'));
});

test('circular dependency reported once', async () => {
  const resources = [
    { id: 'a', name: 'A', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'b', name: 'B', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  const dependencies = [
    { id: 'd1', projectId: 'proj1', sourceId: 'a', targetId: 'b', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd2', projectId: 'proj1', sourceId: 'b', targetId: 'a', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resources;
  mockDependencies = dependencies;

  const result = await run('proj1', 'user1');
  const highFindings = result.findings.filter(f => f.severity === 'high' && f.title.includes('Circular dependency'));
  assert.strictEqual(highFindings.length, 1);
});

test('score never exceeds 100', async () => {
  const resources = [
    { id: 'r1', name: 'R1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'r2', name: 'R2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resources;

  const result = await run('proj1', 'user1');
  assert.ok(result.score <= 100, `score ${result.score} should be <= 100`);
});

test('two dependents give a medium finding and three give high', async () => {
  // r1 has 2 dependents → medium finding
  // r2 has 3 dependents → high finding
  const resources = [
    { id: 'r1', name: 'R1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'r2', name: 'R2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd1', name: 'D1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd2', name: 'D2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd3', name: 'D3', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd4', name: 'D4', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd5', name: 'D5', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  // r1: D1, D2 depend on it → 2 dependents → medium
  // r2: D3, D4, D5 depend on it → 3 dependents → high
  const dependencies = [
    { id: 'dep1', projectId: 'proj1', sourceId: 'd1', targetId: 'r1', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dep2', projectId: 'proj1', sourceId: 'd2', targetId: 'r1', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dep3', projectId: 'proj1', sourceId: 'd3', targetId: 'r2', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dep4', projectId: 'proj1', sourceId: 'd4', targetId: 'r2', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dep5', projectId: 'proj1', sourceId: 'd5', targetId: 'r2', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resources;
  mockDependencies = dependencies;

  const result = await run('proj1', 'user1');
  const mediumFindings = result.findings.filter(f => f.severity === 'medium' && f.title.includes('shared dependency'));
  const highFindings = result.findings.filter(f => f.severity === 'high' && f.title.includes('shared dependency'));
  assert.strictEqual(mediumFindings.length, 1, 'exactly one resource with 2 dependents → medium');
  assert.strictEqual(highFindings.length, 1, 'exactly one resource with 3 dependents → high');
});

test('level is high at 60 or more, medium at 30 or more, otherwise low', async () => {
  // Level high: findings summing to >= 60 → level 'high'
  // Two critical production resources = 50 + one medium finding (12) = 62 → high
  const resourcesHigh = [
    { id: 'r1', name: 'Crit1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString(), environment: 'production', criticality: 'critical' },
    { id: 'r2', name: 'Crit2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString(), environment: 'production', criticality: 'critical' },
    { id: 'r3', name: 'R3', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd1', name: 'D1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd2', name: 'D2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  // r3 has D1, D2 dependents → 2 dependents → medium finding
  const depsHigh = [
    { id: 'dp1', projectId: 'proj1', sourceId: 'd1', targetId: 'r3', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dp2', projectId: 'proj1', sourceId: 'd2', targetId: 'r3', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resourcesHigh;
  mockDependencies = depsHigh;

  const resultHigh = await run('proj1', 'user1');
  assert.strictEqual(resultHigh.level, 'high', `expected level 'high' but got '${resultHigh.level}' (score=${resultHigh.score})`);

  // Level medium: one critical production (25) + one medium finding (12) = 37 → medium
  const resourcesMedium = [
    { id: 'r1', name: 'Crit1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString(), environment: 'production', criticality: 'critical' },
    { id: 'r2', name: 'R2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd1', name: 'D1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'd2', name: 'D2', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  const depsMedium = [
    { id: 'dp1', projectId: 'proj1', sourceId: 'd1', targetId: 'r2', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
    { id: 'dp2', projectId: 'proj1', sourceId: 'd2', targetId: 'r2', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resourcesMedium;
  mockDependencies = depsMedium;
  const resultMedium = await run('proj1', 'user1');
  assert.strictEqual(resultMedium.level, 'medium', `expected level 'medium' but got '${resultMedium.level}' (score=${resultMedium.score})`);

  // Level low: one critical production alone = 25 → low (< 30)
  const resourcesLow = [
    { id: 'r1', name: 'Crit1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString(), environment: 'production', criticality: 'critical' },
  ];
  mockResources = resourcesLow;
  mockDependencies = [];

  const resultLow = await run('proj1', 'user1');
  assert.strictEqual(resultLow.level, 'low', `expected level 'low' but got '${resultLow.level}' (score=${resultLow.score})`);
});

test('dependency pointing to id not in list is ignored', async () => {
  const resources = [
    { id: 'r1', name: 'R1', projectId: 'proj1', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  const dependencies = [
    { id: 'd1', projectId: 'proj1', sourceId: 'r1', targetId: 'nonexistent', type: 'depends', userId: 'user1', createdAt: new Date().toISOString() },
  ];
  mockResources = resources;
  mockDependencies = dependencies;

  const result = await run('proj1', 'user1');
  assert.ok(result !== null);
  // No shared-dependency finding because nonexistent target has no dependents
  const highFindings = result.findings.filter(f => f.severity === 'high');
  assert.strictEqual(highFindings.length, 0);
});
