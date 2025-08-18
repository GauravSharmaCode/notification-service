import { Queue } from 'bullmq';
import { queueRedis } from '../config/redis';
import { config } from '../config';
import { logger } from '../utils/logger';

// Define queue names
export const QUEUE_NAMES = {
  EMAIL_HIGH: 'email-high-priority',
  EMAIL_MEDIUM: 'email-medium-priority',
  EMAIL_LOW: 'email-low-priority',
  SMS_HIGH: 'sms-high-priority',
  SMS_MEDIUM: 'sms-medium-priority',
  SMS_LOW: 'sms-low-priority',
  PUSH_HIGH: 'push-high-priority',
  PUSH_MEDIUM: 'push-medium-priority',
  PUSH_LOW: 'push-low-priority',
  IN_APP: 'in-app-notifications',
} as const;

// Create queues
const createQueue = (name: string) => {
  return new Queue(name, {
    connection: queueRedis,
    defaultJobOptions: {
      removeOnComplete: 100,
      removeOnFail: 50,
      attempts: config.QUEUE_RETRY_ATTEMPTS,
      backoff: {
        type: 'exponential',
        delay: config.QUEUE_RETRY_DELAY,
      },
    },
  });
};

// Initialize all queues
export const emailHighPriorityQueue = createQueue(QUEUE_NAMES.EMAIL_HIGH);
export const emailMediumPriorityQueue = createQueue(QUEUE_NAMES.EMAIL_MEDIUM);
export const emailLowPriorityQueue = createQueue(QUEUE_NAMES.EMAIL_LOW);

export const smsHighPriorityQueue = createQueue(QUEUE_NAMES.SMS_HIGH);
export const smsMediumPriorityQueue = createQueue(QUEUE_NAMES.SMS_MEDIUM);
export const smsLowPriorityQueue = createQueue(QUEUE_NAMES.SMS_LOW);

export const pushHighPriorityQueue = createQueue(QUEUE_NAMES.PUSH_HIGH);
export const pushMediumPriorityQueue = createQueue(QUEUE_NAMES.PUSH_MEDIUM);
export const pushLowPriorityQueue = createQueue(QUEUE_NAMES.PUSH_LOW);

export const inAppQueue = createQueue(QUEUE_NAMES.IN_APP);

// Queue selection helper
export const getQueueForNotification = (channel: string, priority: string = 'MEDIUM') => {
  const queueMap = {
    EMAIL: {
      HIGH: emailHighPriorityQueue,
      CRITICAL: emailHighPriorityQueue,
      MEDIUM: emailMediumPriorityQueue,
      LOW: emailLowPriorityQueue,
    },
    SMS: {
      HIGH: smsHighPriorityQueue,
      CRITICAL: smsHighPriorityQueue,
      MEDIUM: smsMediumPriorityQueue,
      LOW: smsLowPriorityQueue,
    },
    PUSH: {
      HIGH: pushHighPriorityQueue,
      CRITICAL: pushHighPriorityQueue,
      MEDIUM: pushMediumPriorityQueue,
      LOW: pushLowPriorityQueue,
    },
    IN_APP: {
      HIGH: inAppQueue,
      CRITICAL: inAppQueue,
      MEDIUM: inAppQueue,
      LOW: inAppQueue,
    },
  };

  return queueMap[channel as keyof typeof queueMap]?.[priority as keyof typeof queueMap['EMAIL']] || null;
};

// Add job to appropriate queue
export const addNotificationJob = async (
  channel: string,
  priority: string,
  jobData: any,
  options: any = {}
) => {
  try {
    const queue = getQueueForNotification(channel, priority);
    
    if (!queue) {
      throw new Error(`No queue found for channel: ${channel}, priority: ${priority}`);
    }

    const job = await queue.add('process-notification', jobData, {
      priority: getPriorityNumber(priority),
      delay: options.scheduledAt ? new Date(options.scheduledAt).getTime() - Date.now() : 0,
      ...options,
    });

    logger.info('Job added to queue', {
      jobId: job.id,
      queue: queue.name,
      channel,
      priority,
    });

    return job;
  } catch (error) {
    logger.error('Failed to add job to queue', { error, channel, priority, jobData });
    throw error;
  }
};

// Priority number mapping for BullMQ
const getPriorityNumber = (priority: string): number => {
  const priorityMap = {
    CRITICAL: 10,
    HIGH: 7,
    MEDIUM: 5,
    LOW: 1,
  };
  
  return priorityMap[priority as keyof typeof priorityMap] || 5;
};
