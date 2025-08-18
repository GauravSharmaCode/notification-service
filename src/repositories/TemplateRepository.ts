import { postgresql } from '../config/database';
import { logger } from '../utils/logger';

export class TemplateRepository {
  async create(data: any) {
    try {
      return await postgresql.template.create({
        data,
      });
    } catch (error) {
      logger.error('Template repository create error', { error, data });
      throw error;
    }
  }

  async findById(id: string) {
    try {
      return await postgresql.template.findUnique({
        where: { id },
      });
    } catch (error) {
      logger.error('Template repository findById error', { error, id });
      throw error;
    }
  }

  async findAll() {
    try {
      return await postgresql.template.findMany({
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Template repository findAll error', { error });
      throw error;
    }
  }

  async update(id: string, data: any) {
    try {
      return await postgresql.template.update({
        where: { id },
        data,
      });
    } catch (error) {
      logger.error('Template repository update error', { error, id, data });
      throw error;
    }
  }

  async delete(id: string) {
    try {
      return await postgresql.template.delete({
        where: { id },
      });
    } catch (error) {
      logger.error('Template repository delete error', { error, id });
      throw error;
    }
  }
}
