import type { Response } from 'express';
import { paymentService } from '../../services/paymentService.js';
import type { AuthRequest } from '../../types/auth.js';
import { BadRequestError, HttpError } from '../../utils/httpErrors.js';
import { normalizeId } from '../../utils/normalizeId.js';

const CAMPOS_PERMITIDOS_REGISTRO: readonly string[] = ['fechaPago'];
const CAMPOS_PERMITIDOS_ANULACION: readonly string[] = ['motivo'];

function obtenerAdministradorId(req: AuthRequest): number {
    if (!req.user) {
        throw new HttpError(401, 'Usuario no autenticado', 'UNAUTHENTICATED');
    }
    return req.user.id;
}

function obtenerParametroId(req: AuthRequest): number {
    const rawId = req.params.id;
    if (typeof rawId !== 'string') {
        throw new BadRequestError('Identificador inválido');
    }
    return normalizeId(rawId);
}

function parseRegisterPaymentBody(body: unknown): { fechaPago?: string } {
    if (body === undefined) {
        return {};
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new BadRequestError(
            'El cuerpo de la petición debe ser un objeto JSON.'
        );
    }

    const cuerpo = body as Record<string, unknown>;

    for (const campo of Object.keys(cuerpo)) {
        if (!CAMPOS_PERMITIDOS_REGISTRO.includes(campo)) {
            throw new BadRequestError(`El campo ${campo} no está permitido.`);
        }
    }

    if (!Object.hasOwn(cuerpo, 'fechaPago')) {
        return {};
    }

    const fechaPago = cuerpo.fechaPago;
    if (typeof fechaPago !== 'string' || fechaPago.trim() === '') {
        throw new BadRequestError(
            'El campo fechaPago debe ser una fecha en formato YYYY-MM-DD.'
        );
    }

    return { fechaPago: fechaPago.trim() };
}

function parseVoidPaymentBody(body: unknown): { motivo: string } {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new BadRequestError(
            'El cuerpo de la petición debe ser un objeto JSON.'
        );
    }

    const cuerpo = body as Record<string, unknown>;

    for (const campo of Object.keys(cuerpo)) {
        if (!CAMPOS_PERMITIDOS_ANULACION.includes(campo)) {
            throw new BadRequestError(`El campo ${campo} no está permitido.`);
        }
    }

    if (!Object.hasOwn(cuerpo, 'motivo')) {
        throw new BadRequestError('Falta el campo motivo.');
    }

    const motivo = cuerpo.motivo;
    if (typeof motivo !== 'string' || motivo.trim() === '') {
        throw new BadRequestError(
            'El campo motivo debe ser un texto no vacío.'
        );
    }

    return { motivo: motivo.trim() };
}

export const paymentApiController = {
    register(req: AuthRequest, res: Response): void {
        const cuotaId = obtenerParametroId(req);
        const administradorId = obtenerAdministradorId(req);
        const { fechaPago } = parseRegisterPaymentBody(req.body);

        const pago =
            fechaPago !== undefined
                ? paymentService.registerPayment({
                    cuotaId,
                    administradorId,
                    fechaPago,
                })
                : paymentService.registerPayment({
                    cuotaId,
                    administradorId,
                });

        res.status(201).json(pago);
    },

    void(req: AuthRequest, res: Response): void {
        const pagoId = obtenerParametroId(req);
        const administradorId = obtenerAdministradorId(req);
        const { motivo } = parseVoidPaymentBody(req.body);

        const anulado = paymentService.voidPayment({
            pagoId,
            administradorId,
            motivo,
        });

        res.status(200).json(anulado);
    },
};