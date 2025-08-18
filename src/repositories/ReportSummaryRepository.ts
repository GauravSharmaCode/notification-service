import { postgresql } from '../config/database';
import { logger } from '../utils/logger';

export class ReportSummaryRepository {
  async getSummary() {
    try {
      const summaries = await postgresql.reportSummary.groupBy({
        by: ['channel'],
        _sum: {
          totalSent: true,
          totalFailed: true,
          totalDelivered: true,
          totalPending: true,
        },
      });

      return summaries.map((summary: any) => ({
        channel: summary.channel,
        totalSent: summary._sum.totalSent || 0,
        totalFailed: summary._sum.totalFailed || 0,
        totalDelivered: summary._sum.totalDelivered || 0,
        totalPending: summary._sum.totalPending || 0,
      }));
    } catch (error) {
      logger.error('ReportSummary repository getSummary error', { error });
      throw error;
    }
  }

  async getChannelStats(channel: string) {
    try {
      const stats = await postgresql.reportSummary.findMany({
        where: { channel: channel as any },
        orderBy: { date: 'desc' },
        take: 30, // Last 30 days
      });

      return stats;
    } catch (error) {
      logger.error('ReportSummary repository getChannelStats error', {
        error,
        channel,
      });
      throw error;
    }
  }
}
