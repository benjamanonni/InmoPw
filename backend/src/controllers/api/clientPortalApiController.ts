import type { Request, Response } from 'express';
import { operationQueryService } from '../../services/operationQueryService.js';
import type { AuthRequest } from '../../types/auth.js';
import { HttpError } from '../../utils/httpErrors.js';
import { normalizeId } from '../../utils/normalizeId.js';

// El cliente siempre es el del token verificado (verifyToken), nunca un id que venga en la petición.
function obtenerClienteId(req: AuthRequest): number {
    if (!req.user) {
        throw new HttpError(401, 'Usuario no autenticado', 'UNAUTHENTICATED');
    }
    return req.user.id;
}

export const clientPortalApiController = {
    listOperations(req: AuthRequest, res: Response): void {
        const clienteId = obtenerClienteId(req);
        res.json(operationQueryService.listOwnOperations(clienteId));
    },

    getOperationById(req: AuthRequest & Request<{ id: string }>, res: Response): void {
        const clienteId = obtenerClienteId(req);
        const id = normalizeId(req.params.id);
        res.json(operationQueryService.getOwnOperationDetail(id, clienteId));
    },
};
