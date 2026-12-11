import { Router } from 'express';
import { clientPortalApiController } from '../../controllers/api/clientPortalApiController.js';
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
router.use(requireRole('CLIENTE'));
router.use(requirePasswordChanged);

router.get('/operations', clientPortalApiController.listOperations);
router.get('/operations/:id', clientPortalApiController.getOperationById);

export default router;
