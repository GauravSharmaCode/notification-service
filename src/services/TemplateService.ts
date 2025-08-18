import { TemplateRepository } from '../repositories/TemplateRepository';
import { logger } from '../utils/logger';

export interface CreateTemplateDto {
  name: string;
  subject?: string;
  body: string;
  channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  variables?: Record<string, any>;
}

export interface UpdateTemplateDto {
  name?: string;
  subject?: string;
  body?: string;
  variables?: Record<string, any>;
  isActive?: boolean;
}

export class TemplateService {
  private templateRepository: TemplateRepository;

  constructor() {
    this.templateRepository = new TemplateRepository();
  }

  async create(data: CreateTemplateDto, createdBy: string) {
    try {
      const template = await this.templateRepository.create({
        ...data,
        createdBy,
      });

      logger.info('Template created', {
        templateId: template.id,
        name: template.name,
        channel: template.channel,
        createdBy,
      });

      return template;
    } catch (error) {
      logger.error('Failed to create template', { error, data, createdBy });
      throw error;
    }
  }

  async getById(id: string) {
    try {
      return await this.templateRepository.findById(id);
    } catch (error) {
      logger.error('Failed to fetch template', { error, templateId: id });
      throw error;
    }
  }

  async update(id: string, data: UpdateTemplateDto, updatedBy: string) {
    try {
      const template = await this.templateRepository.update(id, data);

      logger.info('Template updated', {
        templateId: id,
        updatedBy,
        changes: Object.keys(data),
      });

      return template;
    } catch (error) {
      logger.error('Failed to update template', { error, templateId: id, data, updatedBy });
      throw error;
    }
  }

  async delete(id: string) {
    try {
      await this.templateRepository.delete(id);

      logger.info('Template deleted', { templateId: id });
    } catch (error) {
      logger.error('Failed to delete template', { error, templateId: id });
      throw error;
    }
  }

  async list() {
    try {
      return await this.templateRepository.findAll();
    } catch (error) {
      logger.error('Failed to list templates', { error });
      throw error;
    }
  }
}
