import { Router } from 'express';
import { clientApiController } from '../../controllers/api/clientApiController.js';
import verifyToken from '../../middlewares/verifyToken.js';
import requireRole, {
    requirePasswordChanged
} from '../../middlewares/requireRole.js';
import requireJson from '../../middlewares/requireJson.js';

const router = Router();

router.use(verifyToken);
router.use(requireRole("ADMIN"));
router.use(requirePasswordChanged);

router.get('/', clientApiController.list);
router.get('/:id', clientApiController.getById);
router.post('/', requireJson, clientApiController.create);

export default router;