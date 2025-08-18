import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController';

const router = Router();
const notificationController = new NotificationController();

// Notification routes
router.post('/', notificationController.send.bind(notificationController));
router.get('/:id', notificationController.getById.bind(notificationController));
router.get('/', notificationController.getByUser.bind(notificationController));

export default router;
