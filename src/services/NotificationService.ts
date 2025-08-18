import { NotificationEventRepository } from '../repositories/NotificationEventRepository';
import { logger } from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export interface SendNotificationDto {
  userId?: string;
  templateId?: string;
  channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  recipient: string;
  subject?: string;
  content: string;
  metadata?: Record<string, any>;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  scheduledAt?: Date;
}

export class NotificationService {
  private notificationRepository: NotificationEventRepository;

  constructor() {
    this.notificationRepository = new NotificationEventRepository();
  }

  async send(data: SendNotificationDto, sentBy: string) {
    try {
      // Generate unique ID for the notification
      const notificationId = uuidv4();

      // Map SendNotificationDto to CreateNotificationEventData
      const createData = {
        id: notificationId,
        userId: data.userId,
        channel: data.channel,
        priority:
          data.priority === 'CRITICAL'
            ? ('URGENT' as const)
            : (data.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT') ||
              ('MEDIUM' as const),
        status: 'PENDING' as const,
        templateId: data.templateId,
        recipient: this.parseRecipient(data.recipient, data.channel),
        payload: {
          subject: data.subject,
          content: data.content,
          sentBy,
          ...data.metadata,
        },
        scheduledAt: data.scheduledAt,
        retryCount: 0,
        maxRetries: 3,
      };

      // Create notification event in MongoDB
      const notification = await this.notificationRepository.create(createData);

      // TODO: Add to queue for processing

      logger.info('Notification queued', {
        notificationId: notification.id,
        channel: notification.channel,
        recipient: notification.recipient,
        sentBy,
      });

      return notification;
    } catch (error) {
      logger.error('Failed to queue notification', { error, data, sentBy });
      throw error;
    }
  }

  async getById(id: string) {
    try {
      return await this.notificationRepository.findById(id);
    } catch (error) {
      logger.error('Failed to fetch notification', {
        error,
        notificationId: id,
      });
      throw error;
    }
  }

  async getByUser(userId: string) {
    try {
      return await this.notificationRepository.findByUserId(userId);
    } catch (error) {
      logger.error('Failed to fetch user notifications', { error, userId });
      throw error;
    }
  }

  private parseRecipient(
    recipient: string,
    channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP'
  ) {
    switch (channel) {
      case 'EMAIL':
        return { email: recipient };
      case 'SMS':
        return { phone: recipient };
      case 'PUSH':
        return { deviceToken: recipient };
      case 'IN_APP':
        return { userId: recipient };
      default:
        return { email: recipient }; // fallback
    }
  }
}
