// TEMPORARY MOCK BACKEND. Data lives in localStorage. Each function mirrors a real endpoint
// (see README "API contract"). Delete this file and set VITE_USE_MOCK=false once the API exists.
const KEY = 'ms_mock_db';
const empty = { users: [], projects: [], resources: [], dependencies: [] };
const load = () => { try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { ...empty }; } };
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250));
const fail = (m) => new Promise((_, r) => setTimeout(() => r(new Error(m)), 250));
const uid = () => Math.random().toString(36).slice(2, 10);

function crud(name, filterKey) {
  return {
    list: (projectId) => {
      const rows = load()[name];
      return wait(filterKey && projectId ? rows.filter((r) => r[filterKey] === projectId) : rows);
    },
    create: (data) => {
      const db = load();
      const row = { ...data, id: uid(), createdAt: new Date().toISOString() };
      db[name].push(row); save(db); return wait(row);
    },
    update: (id, data) => {
      const db = load();
      const i = db[name].findIndex((r) => r.id === id);
      if (i < 0) return fail('Not found');
      db[name][i] = { ...db[name][i], ...data, id }; save(db); return wait(db[name][i]);
    },
    remove: (id) => {
      const db = load();
      db[name] = db[name].filter((r) => r.id !== id);
      if (name === 'projects') {
        db.resources = db.resources.filter((r) => r.projectId !== id);
        db.dependencies = db.dependencies.filter((d) => d.projectId !== id);
      }
      if (name === 'resources') {
        db.dependencies = db.dependencies.filter((d) => d.sourceId !== id && d.targetId !== id);
      }
      save(db); return wait({ id });
    },
  };
}

export const mockAuth = {
  register: ({ name, email, password }) => {
    const db = load();
    if (db.users.some((u) => u.email === email)) return fail('An account with this email already exists');
    const user = { id: uid(), name, email, password };
    db.users.push(user); save(db);
    return wait({ token: 'mock.' + user.id, user: { id: user.id, name, email } });
  },
  login: ({ email, password }) => {
    const u = load().users.find((x) => x.email === email && x.password === password);
    if (!u) return fail('Incorrect email or password');
    return wait({ token: 'mock.' + u.id, user: { id: u.id, name: u.name, email: u.email } });
  },
};
export const mockProjects = crud('projects');
export const mockResources = crud('resources', 'projectId');
export const mockDependencies = crud('dependencies', 'projectId');

// Mirrors GET /projects/:id/risk-assessment
export const mockRisk = {
  run: (projectId) => {
    const db = load();
    const res = db.resources.filter((r) => r.projectId === projectId);
    const deps = db.dependencies.filter((d) => d.projectId === projectId);
    if (!res.length) return fail('Add at least one resource before running an assessment');
    const name = (id) => res.find((r) => r.id === id)?.name || 'Unknown';
    const findings = [];
    const dependents = {};
    deps.forEach((d) => { dependents[d.targetId] = (dependents[d.targetId] || 0) + 1; });
    res.forEach((r) => {
      const n = dependents[r.id] || 0;
      if (n >= 2) findings.push({ id: 'spof-' + r.id, severity: n >= 3 ? 'high' : 'medium', title: `${r.name} is a shared dependency`, detail: `${n} resources depend on it. Migrate it first and test failover.` });
      if (r.criticality === 'critical' && r.environment === 'production')
        findings.push({ id: 'crit-' + r.id, severity: 'high', title: `${r.name} is critical in production`, detail: 'Plan a rollback path and a maintenance window before moving it.' });
    });
    deps.forEach((d) => {
      if (deps.some((e) => e.sourceId === d.targetId && e.targetId === d.sourceId))
        findings.push({ id: 'cyc-' + d.id, severity: 'high', title: `Circular dependency: ${name(d.sourceId)} and ${name(d.targetId)}`, detail: 'Neither can be migrated first. Break the cycle before migrating.' });
    });
    const isolated = res.filter((r) => !deps.some((d) => d.sourceId === r.id || d.targetId === r.id));
    if (isolated.length)
      findings.push({ id: 'iso', severity: 'low', title: `${isolated.length} resource(s) have no mapped dependencies`, detail: isolated.map((r) => r.name).join(', ') + '. Confirm nothing relies on them.' });
    const w = { high: 25, medium: 12, low: 4 };
    const score = Math.min(100, findings.reduce((s, f) => s + w[f.severity], 0));
    const level = score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low';
    return wait({ projectId, score, level, resourceCount: res.length, dependencyCount: deps.length, findings, assessedAt: new Date().toISOString() });
  },
};
