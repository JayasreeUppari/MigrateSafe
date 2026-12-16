const crypto = require('crypto');

/**
 * In-memory resource store (Phase 1). Resources carry both projectId and
 * userId so ownership and project-scoping filters stay explicit.
 */
class ResourceRepository {
  constructor() {
    this.resources = [];
  }

  findAll(filter = {}) {
    return this.resources.filter((r) =>
      (!filter.projectId || r.projectId === filter.projectId) &&
      (!filter.userId || r.userId === filter.userId)
    );
  }

  findById(id, filter = {}) {
    const resource = this.resources.find((r) => r.id === id);
    if (!resource) return null;
    if (filter.userId && resource.userId !== filter.userId) return null;
    if (filter.projectId && resource.projectId !== filter.projectId) return null;
    return resource;
  }

  exists(id) {
    return this.resources.some((r) => r.id === id);
  }

  create(data) {
    const resource = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
    };
    this.resources.push(resource);
    return resource;
  }

  update(id, data) {
    const resource = this.findById(id);
    if (!resource) return null;
    Object.assign(resource, data);
    return resource;
  }

  delete(id) {
    const before = this.resources.length;
    this.resources = this.resources.filter((r) => r.id !== id);
    return this.resources.length < before;
  }

  deleteByProjectId(projectId) {
    this.resources = this.resources.filter((r) => r.projectId !== projectId);
  }
}

module.exports = new ResourceRepository();
module.exports.ResourceRepository = ResourceRepository;
