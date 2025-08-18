import { PrismaClient } from '@prisma/client';
import { connectMongoDB, disconnectMongoDB } from '../models/mongodb';
import { config } from './index';
import { logger } from '../utils/logger';

// PostgreSQL client
export const postgresql = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'info' },
    { emit: 'event', level: 'warn' },
  ],
});

// PostgreSQL event handlers
postgresql.$on('query', (e: any) => {
  logger.debug('PostgreSQL Query', {
    query: e.query,
    params: e.params,
    duration: e.duration,
  });
});

postgresql.$on('error', (e: any) => {
  logger.error('PostgreSQL Error', { error: e });
});

// Database connection functions
export const connectDatabases = async (): Promise<void> => {
  try {
    await postgresql.$connect();
    logger.info('PostgreSQL connected successfully');

    await connectMongoDB(config.MONGODB_URL);
    logger.info('MongoDB connected successfully');
  } catch (error) {
    logger.error('Database connection failed', { error });
    throw error;
  }
};

export const disconnectDatabases = async (): Promise<void> => {
  try {
    await postgresql.$disconnect();
    logger.info('PostgreSQL disconnected');

    await disconnectMongoDB();
    logger.info('MongoDB disconnected');
  } catch (error) {
    logger.error('Database disconnection failed', { error });
    throw error;
  }
};
