import { Request, Response } from 'express';
import { ReportService } from '../services/ReportService';
import { logger } from '../utils/logger';

export class ReportController {
  private reportService: ReportService;

  constructor() {
    this.reportService = new ReportService();
  }

  async getSummary(req: Request, res: Response): Promise<void> {
    try {
      const summary = await this.reportService.getSummary();

      res.json({
        success: true,
        data: summary,
      });
    } catch (error) {
      logger.error('Error fetching report summary', { error });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch report summary',
        },
      });
    }
  }

  async getChannelStats(req: Request, res: Response): Promise<void> {
    try {
      const { channel } = req.params;
      if (!channel) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Channel parameter is required',
          },
        });
        return;
      }

      const stats = await this.reportService.getChannelStats(channel);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      logger.error('Error fetching channel stats', {
        error,
        channel: req.params.channel,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch channel statistics',
        },
      });
    }
  }
}
