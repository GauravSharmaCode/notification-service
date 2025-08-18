import { Request, Response } from 'express';
import { NotificationService } from '../services/NotificationService';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middlewares/auth';

export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  async send(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Authentication required',
          },
        });
        return;
      }

      const notification = await this.notificationService.send(
        req.body,
        req.user.id
      );

      res.status(202).json({
        success: true,
        data: notification,
        message: 'Notification queued for delivery',
      });
    } catch (error) {
      logger.error('Error sending notification', {
        error,
        userId: req.user?.id,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to queue notification',
        },
      });
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json({
          success: false,
          error: {
            message: 'ID parameter is required',
          },
        });
        return;
      }

      const notification = await this.notificationService.getById(id);

      if (!notification) {
        res.status(404).json({
          success: false,
          error: {
            message: 'Notification not found',
          },
        });
        return;
      }

      res.json({
        success: true,
        data: notification,
      });
    } catch (error) {
      logger.error('Error fetching notification', {
        error,
        notificationId: req.params.id,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch notification',
        },
      });
    }
  }

  async getByUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.query.userId as string;

      if (!userId) {
        res.status(400).json({
          success: false,
          error: {
            message: 'userId query parameter is required',
          },
        });
        return;
      }

      const notifications = await this.notificationService.getByUser(userId);

      res.json({
        success: true,
        data: notifications,
      });
    } catch (error) {
      logger.error('Error fetching user notifications', {
        error,
        userId: req.query.userId,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch notifications',
        },
      });
    }
  }
}
