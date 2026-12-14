import type { Request, Response } from 'express';
import { userService } from '../../services/userService.js';
import { BadRequestError } from '../../utils/httpErrors.js';
import { normalizeId } from '../../utils/normalizeId.js';

export const clientApiController = {
    async create(req: Request, res: Response): Promise<void> {

    const { nombre, apellido, email } = req.body;

    if (
        typeof nombre !== 'string' ||
        typeof apellido !== 'string' ||
        typeof email !== 'string'
    ) {
        throw new BadRequestError("Datos inválidos");
    }

    for (const campo of Object.keys(req.body)) {
        if (campo !== 'nombre' && campo !== 'apellido' && campo !== 'email') {
            throw new BadRequestError("Campos no permitidos");
        }
    }

    const resultado = await userService.createClient({
        nombre,
        apellido,
        email
    });

    res.set("Cache-Control", "no-store");
    res.status(201).json(resultado);
},
list(req: Request, res: Response): void {
    const clientes = userService.listClients();

    res.status(200).json(clientes);
},
getById(req: Request<{ id: string }>, res: Response): void {

    const id = normalizeId(req.params.id);

    const cliente = userService.getClientById(id);

    res.status(200).json(cliente);
}
};