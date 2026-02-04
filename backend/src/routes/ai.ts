import { Router } from 'express';
import { AIController } from '../controllers/aiController';
import { authenticate, requirePermission } from '../utils/jwt';

const router = Router();
const aiController = new AIController();

// Public endpoints
router.get('/status', aiController.getStatus.bind(aiController));

// Protected endpoints (require authentication)
router.post('/chat', authenticate, aiController.chatWithAI.bind(aiController));
router.post('/analyze/:vendorId/:assessmentId', authenticate, requirePermission('manage_assessments'), aiController.analyzeVendorRisk.bind(aiController));
router.post('/summarize/:assessmentId', authenticate, requirePermission('manage_assessments'), aiController.generateSummary.bind(aiController));
router.post('/batch-analyze', authenticate, requirePermission('manage_assessments'), aiController.batchAnalyze.bind(aiController));

export default router;