import neo4j, { Driver } from 'neo4j-driver';
import dotenv from 'dotenv';

// Ensure environment variables are loaded
dotenv.config();

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME;
const password = process.env.COGNODB_PASSWORD;

let driver: Driver | null = null;
let isConnected = false;

/**
 * Returns the singleton Neo4j driver instance configured for CognoDB.
 */
export function getDriver(): Driver {
  if (!driver) {
    if (!uri || !username || !password) {
      throw new Error(
        'Database credentials missing. Please configure COGNODB_URI, COGNODB_USERNAME, and COGNODB_PASSWORD in server/.env'
      );
    }
    driver = neo4j.driver(
      uri,
      neo4j.auth.basic(username, password),
      {
        disableLosslessIntegers: true
      }
    );
  }
  return driver;
}

/**
 * Tests the CognoDB connection by executing `RETURN 1 AS result`.
 */
export async function testDatabaseConnection(): Promise<{ success: boolean; result?: number; error?: string }> {
  let session;
  try {
    const drv = getDriver();
    session = drv.session();
    const queryResult = await session.run('RETURN 1 AS result');
    const record = queryResult.records[0];
    const rawVal = record ? record.get('result') : null;
    const result = typeof rawVal?.toNumber === 'function' ? rawVal.toNumber() : Number(rawVal);
    isConnected = true;
    return { success: true, result };
  } catch (error) {
    console.error('[Database] Connection test failed:', error instanceof Error ? error.message : error);
    isConnected = false;
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  } finally {
    if (session) {
      await session.close();
    }
  }
}

/**
 * Verifies database connectivity on server startup.
 */
export async function verifyDatabaseConnection(): Promise<boolean> {
  const testRes = await testDatabaseConnection();
  if (testRes.success) {
    console.log(`[Database] Successfully connected to CognoDB at ${uri}`);
    return true;
  }
  return false;
}

/**
 * Returns the current database connection state.
 */
export function isDatabaseConnected(): boolean {
  return isConnected;
}

/**
 * Closes the Neo4j driver connection cleanly.
 */
export async function closeDriver(): Promise<void> {
  if (driver) {
    console.log('[Database] Closing CognoDB driver connection...');
    await driver.close();
    driver = null;
    isConnected = false;
    console.log('[Database] CognoDB driver connection closed.');
  }
}

