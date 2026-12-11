import { Router } from 'express';
import { statsApiController } from '../../controllers/api/statsApiController.js';
import verifyToken from '../../middlewares/verifyToken.js';
import requireRole, {
    requirePasswordChanged
} from '../../middlewares/requireRole.js';

const router = Router();

router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.use(verifyToken);
router.use(requireRole("ADMIN"));
router.use(requirePasswordChanged);

router.get('/', statsApiController.getDashboardStats);

export default router;
