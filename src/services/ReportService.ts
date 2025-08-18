import { ReportSummaryRepository } from '../repositories/ReportSummaryRepository';
import { logger } from '../utils/logger';

export class ReportService {
  private reportRepository: ReportSummaryRepository;

  constructor() {
    this.reportRepository = new ReportSummaryRepository();
  }

  async getSummary() {
    try {
      return await this.reportRepository.getSummary();
    } catch (error) {
      logger.error('Failed to fetch report summary', { error });
      throw error;
    }
  }

  async getChannelStats(channel: string) {
    try {
      return await this.reportRepository.getChannelStats(channel);
    } catch (error) {
      logger.error('Failed to fetch channel stats', { error, channel });
      throw error;
    }
  }
}
