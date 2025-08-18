// Global test setup
import { config } from '../src/config';

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.POSTGRESQL_URL = 'postgresql://test:test@localhost:5432/test_notification?schema=notification';
process.env.MONGODB_URL = 'mongodb://localhost:27017/test_notification_events';
process.env.REDIS_URL = 'redis://localhost:6379/1';

// Increase timeout for integration tests
jest.setTimeout(30000);
