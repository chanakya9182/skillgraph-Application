import { Router } from 'express';
import { testDatabaseConnection } from '../config/database';

const router = Router();

// General API health check
router.get('/', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    message: 'SkillGraph API is running.'
  });
});

// CognoDB health check endpoint
router.get('/db', async (req, res) => {
  const testResult = await testDatabaseConnection();
  if (testResult.success) {
    res.json({
      success: true,
      status: 'healthy',
      database: 'connected',
      result: testResult.result,
      message: 'Successfully connected to CognoDB Cloud database.'
    });
  } else {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      database: 'disconnected',
      error: testResult.error,
      message: 'Failed to connect to CognoDB Cloud database.'
    });
  }
});

export default router;
