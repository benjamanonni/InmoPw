import { Router } from 'express';
import { propertyApiController } from '../../controllers/api/propertyApiController.js';

const router = Router();

// PENDIENTE (US14, Benja): proteger con verifyToken y requireRole('ADMIN') antes del Controller
router.get('/', propertyApiController.listTypes);

export default router;
