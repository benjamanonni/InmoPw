import db from '../config/database.js';
import { installmentModel } from '../models/installmentModel.js';
import { operationModel } from '../models/operationModel.js';
import { paymentModel } from '../models/paymentModel.js';
import { userModel } from '../models/userModel.js';
import type { Payment } from '../types/payment.js';
import {
    getLocalCommercialDate,
    isValidCommercialDate,
} from '../utils/commercialDates.js';
import {
    BadRequestError,
    ConflictError,
    HttpError,
    NotFoundError,
} from '../utils/httpErrors.js';

export interface RegisterPaymentInput {
    cuotaId: number;
    administradorId: number;
    fechaPago?: string;
}

export interface VoidPaymentInput {
    pagoId: number;
    administradorId: number;
    motivo: string;
}

function isSqliteUniqueConstraintError(err: unknown): boolean {
    return (
        err instanceof Error &&
        'code' in err &&
        err.code === 'SQLITE_CONSTRAINT_UNIQUE'
    );
}

function assertValidAdminActor(administradorId: number): void {
    const admin = userModel.findById(administradorId);
    if (admin === null) {
        throw new HttpError(401, 'Usuario no autenticado', 'UNAUTHENTICATED');
    }
    if (admin.rol !== 'ADMIN') {
        throw new HttpError(
            403,
            'Solo un administrador puede ejecutar esta operación.',
            'FORBIDDEN'
        );
    }
}

export const paymentService = {
    registerPayment({
        cuotaId,
        administradorId,
        fechaPago,
    }: RegisterPaymentInput): Payment {
        const registrar = db.transaction((): Payment => {
            assertValidAdminActor(administradorId);

            const cuota = installmentModel.findById(cuotaId);
            if (cuota === null) {
                throw new NotFoundError('No existe una cuota con ese id.');
            }

            const operacion = operationModel.findById(cuota.operacionId);
            if (operacion === null) {
                throw new NotFoundError(
                    'No existe la operación comercial asociada a la cuota.'
                );
            }

            if (operacion.fechaFinalizacion !== null) {
                throw new ConflictError(
                    'La operación comercial ya está cerrada y no admite nuevos pagos.'
                );
            }

            const hoy = getLocalCommercialDate();
            const fechaEfectiva = fechaPago ?? hoy;

            if (!isValidCommercialDate(fechaEfectiva)) {
                throw new BadRequestError(
                    'La fecha de pago debe tener formato YYYY-MM-DD y corresponder a una fecha válida.'
                );
            }

            if (fechaEfectiva > hoy) {
                throw new BadRequestError(
                    `La fecha de pago no puede ser posterior al día actual (${hoy}).`
                );
            }

            if (fechaEfectiva < operacion.fechaInicio) {
                throw new BadRequestError(
                    `La fecha de pago no puede ser anterior al inicio de la operación (${operacion.fechaInicio}).`
                );
            }

            const pagoVigente = paymentModel.findActiveByInstallmentId(cuota.id);
            if (pagoVigente !== null) {
                throw new ConflictError(
                    'La cuota ya tiene un pago vigente registrado.'
                );
            }

            const pagoId = paymentModel.insert({
                cuotaId: cuota.id,
                administradorId,
                fechaPago: fechaEfectiva,
                importe: cuota.importe,
            });

            if (operacion.tipoOperacion === 'VENTA') {
                const totalCuotas = installmentModel.countByOperationId(
                    operacion.id
                );
                const cuotasPagadas = paymentModel.countActiveByOperationId(
                    operacion.id
                );

                if (
                    totalCuotas === operacion.cantidadCuotas &&
                    cuotasPagadas === operacion.cantidadCuotas
                ) {
                    const cerrada = operationModel.close(operacion.id, hoy);
                    if (!cerrada) {
                        throw new ConflictError(
                            'No se pudo cerrar la venta al liquidar la última cuota porque la operación ya estaba cerrada.'
                        );
                    }
                }
            }

            const creado = paymentModel.findById(pagoId);
            if (creado === null) {
                throw new Error(
                    'No se pudo recuperar el pago recién registrado.'
                );
            }

            return creado;
        });

        try {
            return registrar.immediate();
        } catch (err) {
            if (isSqliteUniqueConstraintError(err)) {
                throw new ConflictError(
                    'La cuota ya tiene un pago vigente registrado.'
                );
            }
            throw err;
        }
    },

    voidPayment({ pagoId, administradorId, motivo }: VoidPaymentInput): Payment {
        const motivoLimpio = motivo.trim();
        if (motivoLimpio === '') {
            throw new BadRequestError(
                'El motivo de anulación es obligatorio y no puede estar vacío.'
            );
        }

        const anular = db.transaction((): Payment => {
            assertValidAdminActor(administradorId);

            const pago = paymentModel.findById(pagoId);
            if (pago === null) {
                throw new NotFoundError('No existe un pago con ese id.');
            }

            if (pago.fechaAnulacion !== null) {
                throw new ConflictError('El pago ya se encuentra anulado.');
            }

            const cuota = installmentModel.findById(pago.cuotaId);
            if (cuota === null) {
                throw new NotFoundError(
                    'No existe la cuota asociada al pago.'
                );
            }

            const operacion = operationModel.findById(cuota.operacionId);
            if (operacion === null) {
                throw new NotFoundError(
                    'No existe la operación comercial asociada al pago.'
                );
            }

            if (operacion.fechaFinalizacion !== null) {
                throw new ConflictError(
                    'No se puede anular un pago perteneciente a una operación comercial cerrada.'
                );
            }

            const fechaAnulacionUtc = new Date().toISOString();
            const anulado = paymentModel.voidById(pago.id, {
                fechaAnulacion: fechaAnulacionUtc,
                administradorAnulacionId: administradorId,
                motivoAnulacion: motivoLimpio,
            });

            if (!anulado) {
                throw new ConflictError('El pago ya fue anulado.');
            }

            const actualizado = paymentModel.findById(pago.id);
            if (actualizado === null) {
                throw new Error(
                    'No se pudo recuperar el pago luego de anularlo.'
                );
            }

            return actualizado;
        });

        return anular.immediate();
    },
};