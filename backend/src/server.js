const app = require('./app');
const { PORT } = require('./config/env');

const server = app.listen(PORT, () => {
  console.log(`MigrateSafe backend running on http://localhost:${PORT}`);
});

server.on('error', (e) => {
  console.error(`Server error: ${e.message}`);
});

module.exports = server;
