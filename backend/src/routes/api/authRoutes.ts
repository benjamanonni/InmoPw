import { Router } from 'express';
import { authController } from '../../controllers/api/authController.js';
import requireJson from '../../middlewares/requireJson.js';
import verifyToken from '../../middlewares/verifyToken.js';

const router = Router();

router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.post('/login', requireJson, authController.login);
router.post(
    '/change-password',
    verifyToken,
    requireJson,
    authController.changePassword
);


export default router;
