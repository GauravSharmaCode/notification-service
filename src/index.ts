import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { logger, logRequest } from './utils/logger';
import { connectDatabases, disconnectDatabases } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { errorHandler } from './middlewares/errorHandler';
import { notFoundHandler } from './middlewares/notFoundHandler';
import { authMiddleware } from './middlewares/auth';
import { idempotencyMiddleware } from './middlewares/idempotency';

// Import routes
import templateRoutes from './routes/templates';
import notificationRoutes from './routes/notifications';
import reportRoutes from './routes/reports';
import healthRoutes from './routes/health';

const app = express();

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Security middleware
if (config.ENABLE_HELMET) {
  app.use(helmet());
}

// CORS
app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true,
  })
);

// Compression
if (config.ENABLE_COMPRESSION) {
  app.use(compression());
}

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  message: {
    error: 'Too many requests from this IP, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use(logRequest);

// Health check route (no auth required)
app.use('/health', healthRoutes);

// API routes with authentication
app.use(`${config.API_PREFIX}/templates`, authMiddleware, templateRoutes);
app.use(
  `${config.API_PREFIX}/notifications`,
  authMiddleware,
  idempotencyMiddleware,
  notificationRoutes
);
app.use(`${config.API_PREFIX}/reports`, authMiddleware, reportRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}, shutting down gracefully`);

  try {
    await disconnectDatabases();
    await disconnectRedis();
    logger.info('All connections closed');
    process.exit(0);
  } catch (error) {
    logger.error('Error during shutdown', { error });
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const startServer = async () => {
  try {
    // Connect to databases
    await connectDatabases();
    await connectRedis();

    // Start HTTP server
    const server = app.listen(config.PORT, () => {
      logger.info(`Notification Service started on port ${config.PORT}`, {
        environment: config.NODE_ENV,
        port: config.PORT,
      });
    });

    // Handle server errors
    server.on('error', error => {
      logger.error('Server error', { error });
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
};

// Start the application
if (require.main === module) {
  startServer();
}

export default app;
