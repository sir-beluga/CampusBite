const app = require('./app');
const { initDatabase, seedDatabase, closeDatabase } = require('./config/database');

const PORT = Number(process.env.PORT) || 5000;

initDatabase();
seedDatabase();

const server = app.listen(PORT, () => {
  console.log(`CampusBite Food Menu API listening on port ${PORT}`);
});

function shutdown() {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
