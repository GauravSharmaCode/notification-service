import { Request, Response } from 'express';
import { TemplateService } from '../services/TemplateService';
import { logger } from '../utils/logger';
import { AuthenticatedRequest } from '../middlewares/auth';

export class TemplateController {
  private templateService: TemplateService;

  constructor() {
    this.templateService = new TemplateService();
  }

  async create(req: AuthenticatedRequest, res: Response): Promise<void> {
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

      const template = await this.templateService.create(req.body, req.user.id);

      res.status(201).json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Error creating template', { error, userId: req.user?.id });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to create template',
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

      const template = await this.templateService.getById(id);

      if (!template) {
        res.status(404).json({
          success: false,
          error: {
            message: 'Template not found',
          },
        });
        return;
      }

      res.json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Error fetching template', {
        error,
        templateId: req.params.id,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to fetch template',
        },
      });
    }
  }

  async update(req: AuthenticatedRequest, res: Response): Promise<void> {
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

      const template = await this.templateService.update(
        id,
        req.body,
        req.user.id
      );

      res.json({
        success: true,
        data: template,
      });
    } catch (error) {
      logger.error('Error updating template', {
        error,
        templateId: req.params.id,
        userId: req.user?.id,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to update template',
        },
      });
    }
  }

  async delete(req: AuthenticatedRequest, res: Response): Promise<void> {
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

      await this.templateService.delete(id);

      res.status(204).send();
    } catch (error) {
      logger.error('Error deleting template', {
        error,
        templateId: req.params.id,
        userId: req.user?.id,
      });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to delete template',
        },
      });
    }
  }

  async list(req: Request, res: Response): Promise<void> {
    try {
      const templates = await this.templateService.list();

      res.json({
        success: true,
        data: templates,
      });
    } catch (error) {
      logger.error('Error listing templates', { error });
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to list templates',
        },
      });
    }
  }
}
