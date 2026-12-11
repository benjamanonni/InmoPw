import db from '../config/database.js';
import { installmentModel } from '../models/installmentModel.js';
import { operationModel } from '../models/operationModel.js';
import { paymentModel } from '../models/paymentModel.js';
import { propertyModel } from '../models/propertyModel.js';
import { userModel } from '../models/userModel.js';
import type { Operation } from '../types/operation.js';
import {
    getLocalCommercialDate,
    getRentalEndDate,
    isRentalTermCompleted,
} from '../utils/commercialDates.js';
import { ConflictError, NotFoundError } from '../utils/httpErrors.js';
import {
    buildInstallmentPlan,
    MIN_SALE_AMOUNT_CENTS,
} from '../utils/installmentCalculator.js';

export interface CreateOperationInput {
    propiedadId: number;
    clienteId: number;
}

function isSqliteUniqueConstraintError(err: unknown): boolean {
    return (
        err instanceof Error &&
        'code' in err &&
        err.code === 'SQLITE_CONSTRAINT_UNIQUE'
    );
}

export const operationService = {
    createOperation({ propiedadId, clienteId }: CreateOperationInput): Operation {
        const registrar = db.transaction((): Operation => {
            const propiedad = propertyModel.findByIdAdmin(propiedadId);
            if (propiedad === null) {
                throw new NotFoundError('No existe una propiedad con ese id.');
            }

            const cliente = userModel.findById(clienteId);
            if (cliente === null) {
                throw new NotFoundError('No existe un cliente con ese id.');
            }

            if (cliente.rol !== 'CLIENTE') {
                throw new ConflictError(
                    'El usuario indicado no tiene rol CLIENTE y no puede contratar una operación.'
                );
            }

            if (!propiedad.activo) {
                throw new ConflictError(
                    'La propiedad está dada de baja y no admite operaciones comerciales.'
                );
            }

            if (propiedad.estado !== 'DISPONIBLE') {
                throw new ConflictError(
                    `La propiedad no está disponible (estado actual: ${propiedad.estado}).`
                );
            }

            if (operationModel.hasOpenForProperty(propiedad.id)) {
                throw new ConflictError(
                    'La propiedad ya tiene una operación comercial abierta.'
                );
            }

            if (
                propiedad.tipoOperacion === 'VENTA' &&
                propiedad.precio < MIN_SALE_AMOUNT_CENTS
            ) {
                throw new ConflictError(
                    `El precio publicado debe ser de al menos ${MIN_SALE_AMOUNT_CENTS} centavos para registrar una venta en 12 cuotas.`
                );
            }

            const fechaInicio = getLocalCommercialDate();
            const tipoOperacion = propiedad.tipoOperacion;
            const importeAcordado = propiedad.precio;
            const plan = buildInstallmentPlan(tipoOperacion, importeAcordado, fechaInicio);
            const nuevoEstado = tipoOperacion === 'VENTA' ? 'VENDIDA' : 'ALQUILADA';

            const operacionId = operationModel.insert({
                propiedadId: propiedad.id,
                clienteId: cliente.id,
                tipoOperacion,
                fechaInicio,
                importeAcordado,
                cantidadCuotas: plan.cantidadCuotas,
            });

            installmentModel.insertMany(operacionId, plan.cuotas);

            const propiedadActualizada = propertyModel.markAsOperated(
                propiedad.id,
                tipoOperacion,
                nuevoEstado
            );
            if (!propiedadActualizada) {
                throw new ConflictError(
                    'No se pudo actualizar el estado de la propiedad porque cambió durante la operación.'
                );
            }

            const creada = operationModel.findById(operacionId);
            if (creada === null) {
                throw new Error('No se pudo recuperar la operación comercial recién creada.');
            }

            return creada;
        });

        try {
            return registrar.immediate();
        } catch (err) {
            if (isSqliteUniqueConstraintError(err)) {
                throw new ConflictError(
                    'La propiedad ya tiene una operación comercial abierta.'
                );
            }
            throw err;
        }
    },

    closeRental(id: number): Operation {
        const cerrar = db.transaction((): Operation => {
            const operacion = operationModel.findById(id);
            if (operacion === null) {
                throw new NotFoundError('No existe una operación comercial con ese id.');
            }

            if (operacion.tipoOperacion !== 'ALQUILER') {
                throw new ConflictError(
                    'Solo las operaciones de alquiler admiten cierre manual.'
                );
            }

            if (operacion.fechaFinalizacion !== null) {
                throw new ConflictError(
                    'La operación de alquiler ya se encuentra cerrada.'
                );
            }

            const propiedad = propertyModel.findByIdAdmin(operacion.propiedadId);
            if (propiedad === null || propiedad.estado !== 'ALQUILADA') {
                throw new ConflictError(
                    'La propiedad asociada no se encuentra en estado ALQUILADA.'
                );
            }

            const hoy = getLocalCommercialDate();
            if (!isRentalTermCompleted(operacion.fechaInicio, hoy)) {
                const fechaFinPlazo = getRentalEndDate(operacion.fechaInicio);
                throw new ConflictError(
                    `El alquiler no puede cerrarse antes de cumplir los 24 meses de contrato (habilitado desde el ${fechaFinPlazo}).`
                );
            }

            const totalCuotas = installmentModel.countByOperationId(operacion.id);
            const cuotasPagadas = paymentModel.countActiveByOperationId(operacion.id);
            if (
                totalCuotas !== operacion.cantidadCuotas ||
                cuotasPagadas !== operacion.cantidadCuotas
            ) {
                throw new ConflictError(
                    `El alquiler tiene cuotas sin pago vigente (${cuotasPagadas}/${operacion.cantidadCuotas} pagadas). No se permite cerrar con deuda.`
                );
            }

            const operacionCerrada = operationModel.close(operacion.id, hoy);
            if (!operacionCerrada) {
                throw new ConflictError(
                    'No se pudo cerrar la operación porque ya fue finalizada.'
                );
            }

            const propiedadLiberada = propertyModel.markRentalAsAvailable(
                operacion.propiedadId
            );
            if (!propiedadLiberada) {
                throw new ConflictError(
                    'No se pudo liberar la propiedad porque ya no se encontraba en estado ALQUILADA.'
                );
            }

            const actualizada = operationModel.findById(operacion.id);
            if (actualizada === null) {
                throw new Error('No se pudo recuperar la operación de alquiler cerrada.');
            }

            return actualizada;
        });

        return cerrar.immediate();
    },
};