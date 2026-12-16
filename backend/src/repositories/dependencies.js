const crypto = require('crypto');

/**
 * In-memory dependency store (Phase 1).
 */
class DependencyRepository {
  constructor() {
    this.dependencies = [];
  }

  findAll(filter = {}) {
    return this.dependencies.filter((d) =>
      (!filter.projectId || d.projectId === filter.projectId) &&
      (!filter.userId || d.userId === filter.userId)
    );
  }

  findById(id, filter = {}) {
    const dep = this.dependencies.find((d) => d.id === id);
    if (!dep) return null;
    if (filter.userId && dep.userId !== filter.userId) return null;
    if (filter.projectId && dep.projectId !== filter.projectId) return null;
    return dep;
  }

  exists(id) {
    return this.dependencies.some((d) => d.id === id);
  }

  create(data) {
    const dep = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
    };
    this.dependencies.push(dep);
    return dep;
  }

  update(id, data) {
    const dep = this.findById(id);
    if (!dep) return null;
    Object.assign(dep, data);
    return dep;
  }

  delete(id) {
    const before = this.dependencies.length;
    this.dependencies = this.dependencies.filter((d) => d.id !== id);
    return this.dependencies.length < before;
  }

  deleteByProjectId(projectId) {
    this.dependencies = this.dependencies.filter((d) => d.projectId !== projectId);
  }

  deleteByResourceIds(resourceIds) {
    const ids = new Set(resourceIds);
    this.dependencies = this.dependencies.filter(
      (d) => !ids.has(d.sourceId) && !ids.has(d.targetId)
    );
  }

  deleteByResourceId(resourceId) {
    this.dependencies = this.dependencies.filter(
      (d) => d.sourceId !== resourceId && d.targetId !== resourceId
    );
  }
}

module.exports = new DependencyRepository();
module.exports.DependencyRepository = DependencyRepository;
