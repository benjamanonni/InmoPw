import type { Request, Response } from 'express';
import { authService } from '../../services/authService.js';
import { BadRequestError, HttpError } from '../../utils/httpErrors.js';
import type { AuthIdentity } from '../../types/user.js';

export const authController = {
    async login(req: Request, res: Response): Promise<void> {
        const { email, password } = req.body;

        if (typeof email !== 'string' || typeof password !== 'string') {
            throw new BadRequestError("Credenciales inválidas");
        }

        for (const campo of Object.keys(req.body)) {
            if (campo !== 'email' && campo !== 'password') {
                throw new BadRequestError("Campos no permitidos");
            }
        }

        const resultado = await authService.login(email, password);

        res.status(200).json(resultado);
    },

    async changePassword(
        req: Request & { user?: AuthIdentity },
        res: Response
    ): Promise<void> {
        if (!req.user) {
            throw new HttpError(401, "Usuario no autenticado");
        }

        const { currentPassword, newPassword } = req.body;

        if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
            throw new BadRequestError("Contraseñas inválidas");
        }

        for (const campo of Object.keys(req.body)) {
            if (campo !== 'currentPassword' && campo !== 'newPassword') {
                throw new BadRequestError("Campos no permitidos");
            }
        }

        await authService.changePassword(req.user.id, currentPassword, newPassword);

        res.status(204).end();
    }
};
