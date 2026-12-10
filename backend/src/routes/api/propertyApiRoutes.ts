import { Router } from 'express';
import { propertyApiController } from '../../controllers/api/propertyApiController.js';
import requireJson from '../../middlewares/requireJson.js';

const router = Router();

// PENDIENTE (US14, Benja): proteger con verifyToken y requireRole('ADMIN') antes del Controller
router.get('/', propertyApiController.list);
router.get('/:id', propertyApiController.getById);
router.post('/', requireJson, propertyApiController.create);
router.put('/:id', requireJson, propertyApiController.update);
router.delete('/:id', propertyApiController.remove);

export default router;
