import type { Request, Response } from 'express';
import { propertyService } from '../../services/propertyServices.js';
import { normalizeId } from '../../utils/normalizeId.js';
import { parsePropertyInput } from '../../utils/propertyInput.js';

export const propertyApiController = {
    listTypes(_req: Request, res: Response): void {
        res.json(propertyService.getPropertyTypes());
    },

    list(_req: Request, res: Response): void {
        res.json(propertyService.listAdminProperties());
    },

    getById(req: Request<{ id: string }>, res: Response): void {
        const id = normalizeId(req.params.id);
        res.json(propertyService.getAdminPropertyById(id));
    },

    create(req: Request, res: Response): void {
        const datos = parsePropertyInput(req.body, 'crear');
        const creada = propertyService.createProperty(datos);
        res.status(201).location(`/api/properties/${creada.id}`).json(creada);
    },

    update(req: Request<{ id: string }>, res: Response): void {
        const id = normalizeId(req.params.id);
        const datos = parsePropertyInput(req.body, 'editar');
        res.json(propertyService.updateProperty(id, datos));
    },

    remove(req: Request<{ id: string }>, res: Response): void {
        const id = normalizeId(req.params.id);
        propertyService.deactivateProperty(id);
        res.status(204).end();
    },
};
