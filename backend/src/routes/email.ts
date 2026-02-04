import { Router } from 'express';
import { EmailController } from '../controllers/emailController';
import { authenticate, requirePermission } from '../utils/jwt';

const router = Router();
const emailController = new EmailController();

// Public endpoints
router.get('/status', emailController.getStatus.bind(emailController));

// Protected endpoints (require authentication and admin permissions)
router.get('/config', authenticate, requirePermission('manage_settings'), emailController.getConfig.bind(emailController));
router.post('/config', authenticate, requirePermission('manage_settings'), emailController.updateConfig.bind(emailController));
router.post('/test', authenticate, requirePermission('manage_settings'), emailController.testConfig.bind(emailController));

// Email sending endpoints
router.post('/send/:vendorId', authenticate, requirePermission('manage_vendors'), emailController.sendQuestionnaire.bind(emailController));
router.post('/send-bulk', authenticate, requirePermission('manage_vendors'), emailController.sendBulkQuestionnaires.bind(emailController));

export default router;