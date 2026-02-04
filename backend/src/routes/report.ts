import express from 'express';
import { reportController } from '../controllers/reportController';
import { authenticate, requirePermission } from '../utils/jwt';

const router = express.Router();

// All report routes require authentication
router.use(authenticate);

// Generate comprehensive report
router.post('/comprehensive', requirePermission('view_reports'), reportController.generateComprehensiveReport);

// Export data
router.post('/export', requirePermission('view_reports'), reportController.exportData);

// Import questions from CSV
router.post('/import/questions', requirePermission('manage_questions'), reportController.importQuestionsFromCSV);

// Download CSV templates
router.get('/template/:type', requirePermission('manage_questions'), reportController.downloadCSVTemplate);

export default router;
