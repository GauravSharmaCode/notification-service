import { Router } from 'express';
import { TemplateController } from '../controllers/TemplateController';

const router = Router();
const templateController = new TemplateController();

// Template CRUD routes
router.post('/', templateController.create.bind(templateController));
router.get('/:id', templateController.getById.bind(templateController));
router.put('/:id', templateController.update.bind(templateController));
router.delete('/:id', templateController.delete.bind(templateController));
router.get('/', templateController.list.bind(templateController));

export default router;
