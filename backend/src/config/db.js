const mongoose = require('mongoose');
const { MONGO_URI } = require('./env');

module.exports = async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB connected');
};