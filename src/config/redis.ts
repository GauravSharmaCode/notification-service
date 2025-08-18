import Redis from 'ioredis';
import { config } from './index';
import { logger } from '../utils/logger';

// Redis client for caching and pub/sub
export const redis = new Redis({
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
  db: config.REDIS_DB,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

// Redis client for BullMQ (separate connection)
export const queueRedis = new Redis({
  host: config.REDIS_HOST,
  port: config.REDIS_PORT,
  password: config.REDIS_PASSWORD,
  db: config.REDIS_DB,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
  lazyConnect: true,
});

// Redis event handlers
redis.on('connect', () => {
  logger.info('Redis cache client connected');
});

redis.on('ready', () => {
  logger.info('Redis cache client ready');
});

redis.on('error', error => {
  logger.error('Redis cache client error', { error });
});

redis.on('close', () => {
  logger.info('Redis cache client disconnected');
});

queueRedis.on('connect', () => {
  logger.info('Redis queue client connected');
});

queueRedis.on('ready', () => {
  logger.info('Redis queue client ready');
});

queueRedis.on('error', error => {
  logger.error('Redis queue client error', { error });
});

queueRedis.on('close', () => {
  logger.info('Redis queue client disconnected');
});

// Redis utility functions
export const connectRedis = async (): Promise<void> => {
  try {
    await redis.connect();
    await queueRedis.connect();
    logger.info('All Redis clients connected successfully');
  } catch (error) {
    logger.error('Redis connection failed', { error });
    throw error;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    await redis.quit();
    await queueRedis.quit();
    logger.info('All Redis clients disconnected');
  } catch (error) {
    logger.error('Redis disconnection failed', { error });
    throw error;
  }
};
