import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../types/auth.js';
import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_ALGORITHM } from '../config/auth.js';
import { HttpError } from '../utils/httpErrors.js';
import { authService } from '../services/authService.js';

export default function verifyToken(
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void {

    const authorization = req.headers.authorization;

    // 1. Validar cabecera
    if (!authorization || !authorization.startsWith("Bearer ")) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Usuario no autenticado");
    }

    const token = authorization.substring(7);

    // 2. Verificar JWT
    let payload;

    try {
        payload = jwt.verify(token, JWT_SECRET, {
            algorithms: [JWT_ALGORITHM]
        });
    } catch {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Token inválido o expirado");
    }

    // 3. Validar contenido
    if (typeof payload === "string") {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Token inválido");
    }

    const id = Number(payload.sub);

    if (
        typeof payload.sub !== "string" ||
        !/^[0-9]+$/.test(payload.sub) ||
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Identidad inválida");
    }

    if (payload.rol !== "ADMIN" && payload.rol !== "CLIENTE") {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Rol inválido");
    }

    if (
        typeof payload.versionCredencial !== "number" ||
        !Number.isSafeInteger(payload.versionCredencial) ||
        payload.versionCredencial <= 0
    ) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Versión inválida");
    }

    if (
        typeof payload.iat !== "number" ||
        typeof payload.exp !== "number" ||
        !Number.isFinite(payload.iat) ||
        !Number.isFinite(payload.exp) ||
        payload.exp <= payload.iat
    ) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Token inválido");
    }

    // 4. Recuperar identidad actual
    const usuario = authService.getAuthenticatedIdentity(id);

    // 5. Comparar JWT con la base de datos
    if (
        usuario.rol !== payload.rol ||
        usuario.versionCredencial !== payload.versionCredencial
    ) {
        res.set("WWW-Authenticate", "Bearer");
        throw new HttpError(401, "Token no vigente");
    }

    // 6. Asignar identidad verificada
    req.user = usuario;

    next();
}