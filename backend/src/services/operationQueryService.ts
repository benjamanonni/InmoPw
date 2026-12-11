import { installmentModel } from '../models/installmentModel.js';
import { operationModel } from '../models/operationModel.js';
import { paymentModel } from '../models/paymentModel.js';
import type { AdminInstallment, ClientInstallment } from '../types/installment.js';
import type {
    AdminOperationDetail,
    AdminOperationSummary,
    ClientOperationDetail,
    ClientOperationSummary,
} from '../types/operation.js';
import { getLocalCommercialDate } from '../utils/commercialDates.js';
import { NotFoundError } from '../utils/httpErrors.js';

const OPERACION_NO_ENCONTRADA = 'No existe una operación con ese id.';

export const operationQueryService = {
    listOperations(): AdminOperationSummary[] {
        return operationModel.findAllAdmin();
    },

    getOperationDetail(id: number): AdminOperationDetail {
        const operacion = operationModel.findByIdAdmin(id);
        if (!operacion) {
            throw new NotFoundError(OPERACION_NO_ENCONTRADA);
        }
        const hoy = getLocalCommercialDate();
        const pagos = paymentModel.findByOperationId(id);
        const cuotas: AdminInstallment[] = installmentModel
            .findByOperationIdWithStatus(id, hoy)
            .map((cuota) => ({
                ...cuota,
                pagos: pagos.filter((pago) => pago.cuotaId === cuota.id),
            }));
        return { ...operacion, cuotas };
    },

    listOwnOperations(clienteId: number): ClientOperationSummary[] {
        return operationModel.findAllByClient(clienteId);
    },

    getOwnOperationDetail(id: number, clienteId: number): ClientOperationDetail {
        const operacion = operationModel.findByIdForClient(id, clienteId);
        if (!operacion) {
            throw new NotFoundError(OPERACION_NO_ENCONTRADA);
        }
        const hoy = getLocalCommercialDate();
        const pagosVigentes = paymentModel.findActiveByOperationId(id);
        const cuotas: ClientInstallment[] = installmentModel
            .findByOperationIdWithStatus(id, hoy)
            .map((cuota) => {
                const pago = pagosVigentes.find((vigente) => vigente.cuotaId === cuota.id);
                return {
                    ...cuota,
                    pago: pago ? { id: pago.id, fechaPago: pago.fechaPago, importe: pago.importe } : null,
                };
            });
        return { ...operacion, cuotas };
    },
};
