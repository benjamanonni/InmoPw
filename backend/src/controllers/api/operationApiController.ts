import type { Request, Response } from 'express';
import {
    operationService,
    type CreateOperationInput,
} from '../../services/operationService.js';
import { BadRequestError } from '../../utils/httpErrors.js';
import { operationQueryService } from '../../services/operationQueryService.js';
import { normalizeId } from '../../utils/normalizeId.js';

const CAMPOS_PERMITIDOS_ALTA: readonly string[] = ['propiedadId', 'clienteId'];

function leerIdEnteroPositivoJson(
    cuerpo: Record<string, unknown>,
    campo: string
): number {
    if (!Object.hasOwn(cuerpo, campo)) {
        throw new BadRequestError(`Falta el campo ${campo}.`);
    }

    const valor = cuerpo[campo];
    if (typeof valor !== 'number' || !Number.isSafeInteger(valor) || valor <= 0) {
        throw new BadRequestError(
            `El campo ${campo} debe ser un número entero positivo.`
        );
    }

    return valor;
}

function parseCreateOperationInput(body: unknown): CreateOperationInput {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new BadRequestError('El cuerpo de la petición debe ser un objeto JSON.');
    }

    const cuerpo = body as Record<string, unknown>;

    for (const campo of Object.keys(cuerpo)) {
        if (!CAMPOS_PERMITIDOS_ALTA.includes(campo)) {
            throw new BadRequestError(`El campo ${campo} no está permitido.`);
        }
    }

    return {
        propiedadId: leerIdEnteroPositivoJson(cuerpo, 'propiedadId'),
        clienteId: leerIdEnteroPositivoJson(cuerpo, 'clienteId'),
    };
}

export const operationApiController = {
    create(req: Request, res: Response): void {
        const datos = parseCreateOperationInput(req.body);
        const creada = operationService.createOperation(datos);
        res.status(201).location(`/api/operations/${creada.id}`).json(creada);
    },

    close(req: Request<{ id: string }>, res: Response): void {
        const id = normalizeId(req.params.id);
        const cerrada = operationService.closeRental(id);
        res.status(200).json(cerrada);
    },

    // US19: listado de operaciones para el ADMIN
    list(_req: Request, res: Response): void {
        res.json(operationQueryService.listOperations());
    },

    // US19: detalle de una operación con cuotas (estado calculado) y pagos
    getById(req: Request<{ id: string }>, res: Response): void {
        const id = normalizeId(req.params.id);
        res.json(operationQueryService.getOperationDetail(id));
    },
};