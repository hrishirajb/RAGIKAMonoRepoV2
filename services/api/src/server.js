import dotenv from 'dotenv';
import app from './app.js';
import { initDatabase } from './models/index.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  // Initialize DB
  const syncDb = process.env.SYNC_DB === 'true' || process.env.SYNC_DB === '1';
  await initDatabase({ force: false });
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server', err);
});