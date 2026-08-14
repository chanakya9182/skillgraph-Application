import { testDatabaseConnection, closeDriver } from '../config/database';

async function runTest() {
  console.log('[Test] Connecting to CognoDB Cloud and testing query...');
  const result = await testDatabaseConnection();
  if (result.success) {
    console.log(`[Test] ✅ Connection successful! Query "RETURN 1 AS result" returned:`, result.result);
    await closeDriver();
    process.exit(0);
  } else {
    console.error(`[Test] ❌ Connection failed! Error:`, result.error);
    await closeDriver();
    process.exit(1);
  }
}

runTest();
