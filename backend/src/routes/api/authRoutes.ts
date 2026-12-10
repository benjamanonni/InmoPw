import { Router } from 'express';
import { authController } from '../../controllers/api/authController.js';
import requireJson from '../../middlewares/requireJson.js';

const router = Router();

router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

router.post('/login', requireJson, authController.login);

// El cambio de contraseña se habilitará en US14 con verifyToken.

export default router;
