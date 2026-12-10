import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/auth.js';
import type { UserRole } from '../types/user.js';
import { HttpError } from '../utils/httpErrors.js';
export default function requireRole(rol: UserRole) {

    return function (
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): void {

        if (!req.user) {
            res.set("WWW-Authenticate", "Bearer");
            throw new HttpError(401, "Usuario no autenticado");
        }

        if (req.user.rol !== rol) {
            throw new HttpError(403, "Acceso denegado", "FORBIDDEN");
        }

        next();
    };
}import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/auth.js';
import type { UserRole } from '../types/user.js';
import { HttpError } from '../utils/httpErrors.js';

export default function requireRole(rol: UserRole) {

    return function (
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): void {

        if (!req.user) {
            res.set("WWW-Authenticate", "Bearer");
            throw new HttpError(401, "Usuario no autenticado");
        }

        if (req.user.rol !== rol) {
            throw new HttpError(403, "Acceso denegado", "FORBIDDEN");
        }

        next();
    };
}

export function requirePasswordChanged(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void {

    if (!req.user) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Usuario no autenticado");
    }

    if (req.user.requiereCambioContrasena) {
        throw new HttpError(
            403,
            "Debes cambiar tu contraseña",
            "CHANGE_PASSWORD_REQUIRED"
        );
    }

    next();
}