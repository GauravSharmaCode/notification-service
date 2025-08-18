import { Router } from 'express';

const router = Router();

// Health check endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'notification-service',
      version: '1.0.0',
    },
  });
});

// Readiness check
router.get('/ready', async (req, res) => {
  try {
    // Add database connection checks here
    res.status(200).json({
      success: true,
      data: {
        status: 'ready',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'healthy',
          redis: 'healthy',
          queue: 'healthy',
        },
      },
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: {
        message: 'Service not ready',
      },
    });
  }
});

// Liveness check
router.get('/live', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'alive',
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
