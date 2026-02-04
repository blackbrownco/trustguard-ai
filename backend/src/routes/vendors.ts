import { Router } from 'express';
import { VendorController } from '../controllers/vendorController';

const router = Router();
const vendorController = new VendorController();

router.get('/', vendorController.getAll);
router.get('/:id', vendorController.getById);
router.post('/', vendorController.create);
router.put('/:id', vendorController.update);
router.delete('/:id', vendorController.delete);

export default router;