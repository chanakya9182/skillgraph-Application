import app from './app';
import { verifyDatabaseConnection, closeDriver } from './config/database';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('[Server] Starting SkillGraph API server...');
  
  // Try connecting to database
  const dbConnected = await verifyDatabaseConnection();
  if (!dbConnected) {
    console.warn('[Server] WARNING: CognoDB is offline or credentials are missing. The API will respond with 503 for database-dependent endpoints.');
  }

  const server = app.listen(PORT, () => {
    console.log(`[Server] SkillGraph API is listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    console.log('\n[Server] Shutting down server...');
    server.close(async () => {
      console.log('[Server] Express HTTP server stopped.');
      await closeDriver();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
