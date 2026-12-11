import { Router } from 'express';
import { operationApiController } from '../../controllers/api/operationApiController.js';
import requireJson from '../../middlewares/requireJson.js';
import requireRole, {
    requirePasswordChanged,
} from '../../middlewares/requireRole.js';
import verifyToken from '../../middlewares/verifyToken.js';

const router = Router();

router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.use(verifyToken);
router.use(requireRole('ADMIN'));
router.use(requirePasswordChanged);

// US17: alta comercial y cierre manual de alquiler (US19 sumará los GET aquí)
router.post('/', requireJson, operationApiController.create);
router.post('/:id/close', operationApiController.close);

// US19: consultas privadas del ADMIN
router.get('/', operationApiController.list);
router.get('/:id', operationApiController.getById);

export default router;