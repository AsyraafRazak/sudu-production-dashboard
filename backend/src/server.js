const env = require('./config/env');
const { createDatabase } = require('./db/database');
const { seedDatabaseIfEmpty } = require('./db/seed');
const { createApp } = require('./app');

async function startServer() {
  const db = await createDatabase(env.dbPath);
  const seededCount = seedDatabaseIfEmpty(db);

  if (seededCount > 0) {
    console.log(`[DB] Seeded ${seededCount} realistic manufacturing production orders.`);
  }

  const app = createApp(db);

  const server = app.listen(env.port, () => {
    console.log(`[API] SuDu Production Order API listening on http://localhost:${env.port}`);
  });

  const shutdown = () => {
    console.log('\n[API] Shutting down gracefully...');
    server.close(() => {
      db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[API] Failed to start server:', err);
  process.exit(1);
});
