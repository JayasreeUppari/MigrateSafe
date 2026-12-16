
const mongoose = require('mongoose');
const Project = require('../models/Project');

class ProjectRepository {
  async findAll(filter = {}) {
    const query = {};

    if (filter.userId) {
      query.userId = filter.userId;
    }

    return await Project.find(query);
  }

  async findById(id, filter = {}) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    const query = { _id: id };

    if (filter.userId) {
      query.userId = filter.userId;
    }

    return await Project.findOne(query);
  }

  // Existence check ignores ownership (preserves 403 vs 404 behavior).
  async exists(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }

    const project = await Project.exists({ _id: id });
    return !!project;
  }

  async create(data) {
    const project = new Project(data);
    return await project.save();
  }

  async update(id, data) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return null;
    }

    return await Project.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true
      }
    );
  }

  async delete(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return false;
    }

    const result = await Project.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }
}

module.exports = new ProjectRepository();
module.exports.ProjectRepository = ProjectRepository;
