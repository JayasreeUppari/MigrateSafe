const mongoose = require('mongoose');
const Dependency = require('../models/Dependency');

const isId = (id) => mongoose.Types.ObjectId.isValid(id);

class DependencyRepository {
  findAll(filter = {}) {
    const query = {};
    if (filter.projectId) query.projectId = filter.projectId;
    if (filter.userId) query.userId = filter.userId;
    return Dependency.find(query);
  }

  async findById(id, filter = {}) {
    if (!isId(id)) return null;
    const query = { _id: id };
    if (filter.userId) query.userId = filter.userId;
    return Dependency.findOne(query);
  }

  create(data) {
    return Dependency.create(data);
  }

  update(id, data) {
    return Dependency.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async delete(id) {
    const result = await Dependency.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  deleteByProjectId(projectId) {
    return Dependency.deleteMany({ projectId });
  }

  deleteByResourceId(resourceId) {
    return Dependency.deleteMany({ $or: [{ sourceId: resourceId }, { targetId: resourceId }] });
  }
}

module.exports = new DependencyRepository();
module.exports.DependencyRepository = DependencyRepository;
