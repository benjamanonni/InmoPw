import { Router, type NextFunction, type Request, type Response } from 'express';
import { paymentApiController } from '../../controllers/api/paymentApiController.js';
import requireJson from '../../middlewares/requireJson.js';
import requireRole, {
    requirePasswordChanged,
} from '../../middlewares/requireRole.js';
import verifyToken from '../../middlewares/verifyToken.js';
import { BadRequestError, HttpError } from '../../utils/httpErrors.js';

function applyPrivateAdminGuards(router: Router): void {
    router.use((_req, res, next) => {
        res.set('Cache-Control', 'no-store');
        next();
    });
    router.use(verifyToken);
    router.use(requireRole('ADMIN'));
    router.use(requirePasswordChanged);
}

// El registro de pago admite cuerpo ausente o {} (con fechaPago opcional).
// Si se envía contenido, debe ser JSON válido en formato objeto.
function allowOptionalJson(
    req: Request,
    _res: Response,
    next: NextFunction
): void {
    const contentType = req.is('application/json');

    if (contentType === null || req.get('content-length') === '0') {
        next();
        return;
    }

    if (!contentType) {
        next(new HttpError(415, 'El contenido debe estar en formato JSON.'));
        return;
    }

    if (
        req.body === undefined ||
        req.body === null ||
        typeof req.body !== 'object' ||
        Array.isArray(req.body)
    ) {
        next(new BadRequestError('El cuerpo JSON no es válido.'));
        return;
    }

    next();
}

export const installmentPaymentApiRoutes = Router();
applyPrivateAdminGuards(installmentPaymentApiRoutes);
installmentPaymentApiRoutes.post(
    '/:id/payments',
    allowOptionalJson,
    paymentApiController.register
);

const paymentApiRoutes = Router();
applyPrivateAdminGuards(paymentApiRoutes);
paymentApiRoutes.post('/:id/void', requireJson, paymentApiController.void);

export default paymentApiRoutes;