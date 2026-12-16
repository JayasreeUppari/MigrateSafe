const crypto = require('crypto');

/**
 * In-memory project store (Phase 1). Scoping by userId is always a filter
 * passed in via findAll/findById arguments so ownership checks live in one
 * place (controllers use { userId } filters).
 */
class ProjectRepository {
  constructor() {
    this.projects = [];
  }

  findAll(filter = {}) {
    return this.projects.filter((p) =>
      (!filter.userId || p.userId === filter.userId)
    );
  }

  findById(id, filter = {}) {
    const project = this.projects.find((p) => p.id === id);
    if (!project) return null;
    if (filter.userId && project.userId !== filter.userId) return null;
    return project;
  }

  /** Existence check ignoring ownership — lets controllers return 403 vs 404. */
  exists(id) {
    return this.projects.some((p) => p.id === id);
  }

  create(data) {
    const project = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...data,
    };
    this.projects.push(project);
    return project;
  }

  update(id, data) {
    const project = this.findById(id);
    if (!project) return null;
    Object.assign(project, data);
    return project;
  }

  delete(id) {
    const before = this.projects.length;
    this.projects = this.projects.filter((p) => p.id !== id);
    return this.projects.length < before;
  }
}

module.exports = new ProjectRepository();
module.exports.ProjectRepository = ProjectRepository;
