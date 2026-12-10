import { Router } from 'express';
import { propertyApiController } from '../../controllers/api/propertyApiController.js';
import requireJson from '../../middlewares/requireJson.js';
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

router.get('/', propertyApiController.list);
router.get('/:id', propertyApiController.getById);
router.post('/', requireJson, propertyApiController.create);
router.put('/:id', requireJson, propertyApiController.update);
router.delete('/:id', propertyApiController.remove);

export default router;
