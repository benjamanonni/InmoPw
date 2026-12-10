import { Router } from 'express';
import { propertyApiController } from '../../controllers/api/propertyApiController.js';
import verifyToken from '../../middlewares/verifyToken.js';
import requireRole, {
    requirePasswordChanged
} from '../../middlewares/requireRole.js';

const router = Router();

router.use(verifyToken);
router.use(requireRole("ADMIN"));
router.use(requirePasswordChanged);

router.get('/', propertyApiController.listTypes);

export default router;