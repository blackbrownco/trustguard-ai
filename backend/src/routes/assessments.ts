import { Router } from 'express';
import { AssessmentController } from '../controllers/assessmentController';

const router = Router();
const assessmentController = new AssessmentController();

router.get('/', assessmentController.getAll);
router.get('/:id', assessmentController.getById);
router.get('/vendor/:vendorId', assessmentController.getByVendorId);
router.post('/', assessmentController.create);
router.put('/:id', assessmentController.update);
router.delete('/:id', assessmentController.delete);

export default router;