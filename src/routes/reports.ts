import { Router } from 'express';
import { ReportController } from '../controllers/ReportController';

const router = Router();
const reportController = new ReportController();

// Report routes
router.get('/summary', reportController.getSummary.bind(reportController));
router.get('/channel/:channel', reportController.getChannelStats.bind(reportController));

export default router;
