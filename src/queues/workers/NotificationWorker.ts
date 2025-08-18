import { Worker, Job } from 'bullmq';
import { queueRedis } from '../../config/redis';
import { config } from '../../config';
import { logger } from '../../utils/logger';
import { NotificationEventRepository } from '../../repositories/NotificationEventRepository';

export class NotificationWorker {
  private workers: Worker[] = [];
  private notificationRepository: NotificationEventRepository;

  constructor() {
    this.notificationRepository = new NotificationEventRepository();
  }

  start() {
    // Create workers for different queue types
    const queueNames = [
      'email-high-priority',
      'email-medium-priority', 
      'email-low-priority',
      'sms-high-priority',
      'sms-medium-priority',
      'sms-low-priority',
      'push-high-priority',
      'push-medium-priority',
      'push-low-priority',
      'in-app-notifications',
    ];

    queueNames.forEach(queueName => {
      const worker = new Worker(
        queueName,
        this.processNotification.bind(this),
        {
          connection: queueRedis,
          concurrency: config.QUEUE_CONCURRENCY,
          limiter: {
            max: 10,
            duration: 1000, // 10 jobs per second per worker
          },
        }
      );

      // Event handlers
      worker.on('completed', (job) => {
        logger.info('Job completed', {
          jobId: job.id,
          queue: queueName,
          processingTime: job.processedOn ? Date.now() - job.processedOn : 'unknown',
        });
      });

      worker.on('failed', (job, err) => {
        logger.error('Job failed', {
          jobId: job?.id,
          queue: queueName,
          error: err,
          attempts: job?.attemptsMade,
        });
      });

      worker.on('error', (err) => {
        logger.error('Worker error', { queue: queueName, error: err });
      });

      this.workers.push(worker);
      logger.info('Worker started', { queue: queueName });
    });
  }

  async processNotification(job: Job) {
    const { notificationId, channel, recipient, content, subject } = job.data;

    try {
      logger.info('Processing notification', {
        jobId: job.id,
        notificationId,
        channel,
        recipient: recipient.substring(0, 10) + '***', // Mask recipient for privacy
      });

      // Update status to processing
      await this.notificationRepository.updateStatus(notificationId, 'PROCESSING');

      // TODO: Implement actual delivery logic based on channel
      switch (channel) {
        case 'EMAIL':
          await this.sendEmail(recipient, subject, content);
          break;
        case 'SMS':
          await this.sendSMS(recipient, content);
          break;
        case 'PUSH':
          await this.sendPush(recipient, content);
          break;
        case 'IN_APP':
          await this.sendInApp(recipient, content);
          break;
        default:
          throw new Error(`Unsupported channel: ${channel}`);
      }

      // Update status to sent
      await this.notificationRepository.updateStatus(notificationId, 'SENT');

      logger.info('Notification sent successfully', {
        jobId: job.id,
        notificationId,
        channel,
      });

    } catch (error) {
      // Update status to failed
      await this.notificationRepository.updateStatus(
        notificationId,
        'FAILED',
        error instanceof Error ? error.message : 'Unknown error'
      );

      logger.error('Failed to process notification', {
        jobId: job.id,
        notificationId,
        error,
      });

      throw error; // This will trigger BullMQ retry mechanism
    }
  }

  private async sendEmail(recipient: string, subject: string, content: string) {
    // TODO: Implement email sending logic
    logger.info('Sending email', { recipient, subject });
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async sendSMS(recipient: string, content: string) {
    // TODO: Implement SMS sending logic
    logger.info('Sending SMS', { recipient });
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async sendPush(recipient: string, content: string) {
    // TODO: Implement push notification logic
    logger.info('Sending push notification', { recipient });
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  private async sendInApp(recipient: string, content: string) {
    // TODO: Implement in-app notification logic (Redis pub/sub)
    logger.info('Sending in-app notification', { recipient });
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  async stop() {
    logger.info('Stopping notification workers...');
    
    const closePromises = this.workers.map(worker => worker.close());
    await Promise.all(closePromises);
    
    logger.info('All notification workers stopped');
  }
}
