
const mongoose = require('mongoose');
const Resource = require('../models/Resource');

class ResourceRepository {
  async findAll(filter = {}) {
    const query = {};

    if (filter.projectId) query.projectId = filter.projectId;
    if (filter.userId) query.userId = filter.userId;

    return await Resource.find(query);
  }

  async findById(id, filter = {}) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;

    const query = { _id: id };

    if (filter.userId) query.userId = filter.userId;
    if (filter.projectId) query.projectId = filter.projectId;

    return await Resource.findOne(query);
  }

  async exists(id) {
    const resource = await Resource.exists({ _id: id });
    return !!resource;
  }

  async create(data) {
    const resource = new Resource(data);
    return await resource.save();
  }

  async update(id, data) {
    return await Resource.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true
      }
    );
  }

  async delete(id) {
    const result = await Resource.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  async deleteByProjectId(projectId) {
    await Resource.deleteMany({ projectId });
  }
}

module.exports = new ResourceRepository();
module.exports.ResourceRepository = ResourceRepository;
