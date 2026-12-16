const User = require('../models/User');

const clean = (email) => String(email).toLowerCase().trim();

module.exports = {
  findByEmail: (email) => User.findOne({ email: clean(email) }),
  // password has select:false, so login must ask for it explicitly
  findByEmailWithPassword: (email) => User.findOne({ email: clean(email) }).select('+password'),
  findById: (id) => User.findById(id),
  create: (data) => User.create(data),
};