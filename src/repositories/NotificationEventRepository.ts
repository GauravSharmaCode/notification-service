import { NotificationEvent, INotificationEvent } from '../models/mongodb';
import { FilterQuery, UpdateQuery } from 'mongoose';
import { logger } from '../utils/logger';

export interface CreateNotificationEventData {
  id: string;
  userId?: string;
  channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status?: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED';
  templateId?: string;
  recipient: {
    email?: string;
    phone?: string;
    deviceToken?: string;
    userId?: string;
  };
  payload: Record<string, any>;
  scheduledAt?: Date;
  retryCount?: number;
  maxRetries?: number;
  metadata?: Record<string, any>;
}

export interface UpdateNotificationEventData {
  status?: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED';
  sentAt?: Date;
  deliveredAt?: Date;
  failedAt?: Date;
  errorMessage?: string;
  retryCount?: number;
  metadata?: Record<string, any>;
}

export interface NotificationEventFilters {
  userId?: string;
  channel?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  status?: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  templateId?: string;
  startDate?: Date;
  endDate?: Date;
  email?: string;
  phone?: string;
}

export class NotificationEventRepository {
  async create(data: CreateNotificationEventData): Promise<INotificationEvent> {
    try {
      const event = new NotificationEvent(data);
      const savedEvent = await event.save();
      logger.info('NotificationEvent created successfully', {
        id: savedEvent.id,
      });
      return savedEvent;
    } catch (error) {
      logger.error('NotificationEvent repository create error', {
        error,
        data,
      });
      throw error;
    }
  }

  async findById(id: string): Promise<INotificationEvent | null> {
    try {
      const event = await NotificationEvent.findOne({ id }).exec();
      return event;
    } catch (error) {
      logger.error('NotificationEvent repository findById error', {
        error,
        id,
      });
      throw error;
    }
  }

  async findMany(
    filters: NotificationEventFilters = {},
    limit: number = 50,
    offset: number = 0
  ): Promise<INotificationEvent[]> {
    try {
      const query: FilterQuery<INotificationEvent> = {};

      // Apply filters
      if (filters.userId) query.userId = filters.userId;
      if (filters.channel) query.channel = filters.channel;
      if (filters.status) query.status = filters.status;
      if (filters.priority) query.priority = filters.priority;
      if (filters.templateId) query.templateId = filters.templateId;
      if (filters.email) query['recipient.email'] = filters.email;
      if (filters.phone) query['recipient.phone'] = filters.phone;

      // Date range filter
      if (filters.startDate || filters.endDate) {
        query.createdAt = {};
        if (filters.startDate) query.createdAt.$gte = filters.startDate;
        if (filters.endDate) query.createdAt.$lte = filters.endDate;
      }

      const events = await NotificationEvent.find(query)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .exec();

      return events;
    } catch (error) {
      logger.error('NotificationEvent repository findMany error', {
        error,
        filters,
      });
      throw error;
    }
  }

  async update(
    id: string,
    data: UpdateNotificationEventData
  ): Promise<INotificationEvent | null> {
    try {
      const updateData: UpdateQuery<INotificationEvent> = {
        ...data,
        updatedAt: new Date(),
      };

      const updatedEvent = await NotificationEvent.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      ).exec();

      if (updatedEvent) {
        logger.info('NotificationEvent updated successfully', { id });
      }

      return updatedEvent;
    } catch (error) {
      logger.error('NotificationEvent repository update error', {
        error,
        id,
        data,
      });
      throw error;
    }
  }

  async updateStatus(
    id: string,
    status: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED',
    errorMessage?: string
  ): Promise<INotificationEvent | null> {
    try {
      const updateData: UpdateQuery<INotificationEvent> = {
        status,
        updatedAt: new Date(),
      };

      if (status === 'SENT') {
        updateData.sentAt = new Date();
      } else if (status === 'DELIVERED') {
        updateData.deliveredAt = new Date();
      } else if (status === 'FAILED') {
        updateData.failedAt = new Date();
        if (errorMessage) {
          updateData.errorMessage = errorMessage;
        }
      }

      const updatedEvent = await NotificationEvent.findOneAndUpdate(
        { id },
        updateData,
        { new: true }
      ).exec();

      if (updatedEvent) {
        logger.info('NotificationEvent status updated', { id, status });
      }

      return updatedEvent;
    } catch (error) {
      logger.error('NotificationEvent repository updateStatus error', {
        error,
        id,
        status,
      });
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await NotificationEvent.findOneAndDelete({ id }).exec();
      const deleted = result !== null;

      if (deleted) {
        logger.info('NotificationEvent deleted successfully', { id });
      }

      return deleted;
    } catch (error) {
      logger.error('NotificationEvent repository delete error', { error, id });
      throw error;
    }
  }

  async findByUserId(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<INotificationEvent[]> {
    try {
      const events = await NotificationEvent.find({ userId })
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .exec();

      return events;
    } catch (error) {
      logger.error('NotificationEvent repository findByUserId error', {
        error,
        userId,
      });
      throw error;
    }
  }

  async findByStatus(
    status: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED',
    limit: number = 50,
    offset: number = 0
  ): Promise<INotificationEvent[]> {
    try {
      const events = await NotificationEvent.find({ status })
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .exec();

      return events;
    } catch (error) {
      logger.error('NotificationEvent repository findByStatus error', {
        error,
        status,
      });
      throw error;
    }
  }

  async findScheduledNotifications(
    beforeDate: Date = new Date(),
    limit: number = 100
  ): Promise<INotificationEvent[]> {
    try {
      const events = await NotificationEvent.find({
        status: 'PENDING',
        scheduledAt: { $lte: beforeDate },
      })
        .sort({ scheduledAt: 1, priority: -1 })
        .limit(limit)
        .exec();

      return events;
    } catch (error) {
      logger.error(
        'NotificationEvent repository findScheduledNotifications error',
        { error }
      );
      throw error;
    }
  }

  async findFailedWithRetries(
    limit: number = 50
  ): Promise<INotificationEvent[]> {
    try {
      const events = await NotificationEvent.find({
        status: 'FAILED',
        $expr: { $lt: ['$retryCount', '$maxRetries'] },
      })
        .sort({ failedAt: 1 })
        .limit(limit)
        .exec();

      return events;
    } catch (error) {
      logger.error('NotificationEvent repository findFailedWithRetries error', {
        error,
      });
      throw error;
    }
  }

  async incrementRetryCount(id: string): Promise<INotificationEvent | null> {
    try {
      const updatedEvent = await NotificationEvent.findOneAndUpdate(
        { id },
        {
          $inc: { retryCount: 1 },
          updatedAt: new Date(),
        },
        { new: true }
      ).exec();

      if (updatedEvent) {
        logger.info('NotificationEvent retry count incremented', { id });
      }

      return updatedEvent;
    } catch (error) {
      logger.error('NotificationEvent repository incrementRetryCount error', {
        error,
        id,
      });
      throw error;
    }
  }

  async countByFilters(
    filters: NotificationEventFilters = {}
  ): Promise<number> {
    try {
      const query: FilterQuery<INotificationEvent> = {};

      // Apply same filters as findMany
      if (filters.userId) query.userId = filters.userId;
      if (filters.channel) query.channel = filters.channel;
      if (filters.status) query.status = filters.status;
      if (filters.priority) query.priority = filters.priority;
      if (filters.templateId) query.templateId = filters.templateId;
      if (filters.email) query['recipient.email'] = filters.email;
      if (filters.phone) query['recipient.phone'] = filters.phone;

      if (filters.startDate || filters.endDate) {
        query.createdAt = {};
        if (filters.startDate) query.createdAt.$gte = filters.startDate;
        if (filters.endDate) query.createdAt.$lte = filters.endDate;
      }

      const count = await NotificationEvent.countDocuments(query).exec();
      return count;
    } catch (error) {
      logger.error('NotificationEvent repository countByFilters error', {
        error,
        filters,
      });
      throw error;
    }
  }

  async getDeliveryStats(
    startDate: Date,
    endDate: Date
  ): Promise<{
    total: number;
    sent: number;
    delivered: number;
    failed: number;
    pending: number;
  }> {
    try {
      const pipeline = [
        {
          $match: {
            createdAt: {
              $gte: startDate,
              $lte: endDate,
            },
          },
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ];

      const results = await NotificationEvent.aggregate(pipeline).exec();

      const stats = {
        total: 0,
        sent: 0,
        delivered: 0,
        failed: 0,
        pending: 0,
      };

      results.forEach(result => {
        const status = result._id.toLowerCase();
        const count = result.count;

        stats.total += count;
        if (status === 'sent') stats.sent = count;
        else if (status === 'delivered') stats.delivered = count;
        else if (status === 'failed') stats.failed = count;
        else if (status === 'pending' || status === 'processing')
          stats.pending += count;
      });

      return stats;
    } catch (error) {
      logger.error('NotificationEvent repository getDeliveryStats error', {
        error,
        startDate,
        endDate,
      });
      throw error;
    }
  }
}
