const test = require('node:test');
const assert = require('node:assert');
const { planMigration } = require('../src/services/migrationOrder.js');

function normalize(result) {
  return {
    waves: result.waves.map(w => [...w].sort()),
    cycles: result.cycles.map(c => [...c].sort()),
  };
}

test('no dependencies: all resources in one wave', () => {
  const { waves, cycles } = planMigration(['web', 'api', 'db'], []);
  assert.strictEqual(waves.length, 1);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[0], ['api', 'db', 'web']);
  assert.deepStrictEqual(cycles, []);
});

test('chain web -> api -> db: db first, then api, then web', () => {
  const deps = [
    { sourceId: 'web', targetId: 'api' },
    { sourceId: 'api', targetId: 'db' },
  ];
  const { waves, cycles } = planMigration(['web', 'api', 'db'], deps);
  assert.strictEqual(waves.length, 3);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[0], ['db']);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[1], ['api']);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[2], ['web']);
  assert.deepStrictEqual(cycles, []);
});

test('two-way loop: both in same wave and listed in cycles', () => {
  const deps = [
    { sourceId: 'a', targetId: 'b' },
    { sourceId: 'b', targetId: 'a' },
  ];
  const { waves, cycles } = planMigration(['a', 'b'], deps);
  assert.strictEqual(waves.length, 1);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[0], ['a', 'b']);
  assert.deepStrictEqual(normalize({ waves, cycles }).cycles, [['a', 'b']]);
});

test('loop of three with fourth depending on it: fourth in a later wave', () => {
  const deps = [
    { sourceId: 'a', targetId: 'b' },
    { sourceId: 'b', targetId: 'c' },
    { sourceId: 'c', targetId: 'a' },
    { sourceId: 'd', targetId: 'a' },
  ];
  const { waves, cycles } = planMigration(['a', 'b', 'c', 'd'], deps);
  assert.strictEqual(waves.length, 2);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[0], ['a', 'b', 'c']);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[1], ['d']);
  assert.deepStrictEqual(normalize({ waves, cycles }).cycles, [['a', 'b', 'c']]);
});

test('dependency pointing to id not in list is ignored', () => {
  const deps = [
    { sourceId: 'web', targetId: 'missing-db' },
  ];
  const { waves, cycles } = planMigration(['web'], deps);
  assert.strictEqual(waves.length, 1);
  assert.deepStrictEqual(normalize({ waves, cycles }).waves[0], ['web']);
  assert.deepStrictEqual(cycles, []);
});
