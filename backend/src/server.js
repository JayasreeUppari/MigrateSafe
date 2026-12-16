const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');
const { PORT } = require('./config/env');

async function start() {
  try {
    await connectDB();
  } catch (e) {
    console.error(`MongoDB connection failed: ${e.message}`);
    process.exit(1);
  }

  const server = app.listen(PORT, () => {
    console.log(`MigrateSafe backend running on http://localhost:${PORT}`);
  });

  server.on('error', (e) => {
    console.error(`Server error: ${e.message}`);
    process.exit(1);
  });

  // Close the HTTP server and the DB connection cleanly on Ctrl+C or a deploy restart.
  const shutdown = () => {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

start();