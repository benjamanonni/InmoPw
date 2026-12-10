import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {JWT_SECRET,JWT_ALGORITHM,JWT_EXPIRATION,BCRYPT_ROUNDS} from '../config/auth.js';
import { userModel,mapRowToUserSummary} from '../models/userModel.js';
import { BadRequestError, HttpError } from '../utils/httpErrors.js';
import type { UserSummary,AuthIdentity } from '../types/user.js';

interface LoginResult {
    token: string;
    user: UserSummary;
}

export const authService = {async login(email: string,password: string): Promise<LoginResult> {
        const emailNormalizado = email.trim().toLowerCase();

        if (!emailNormalizado || !password) {
            throw new BadRequestError("Credenciales incompletas");
        }
        if (Buffer.byteLength(password, 'utf8') > 72) {
            throw new BadRequestError("Contraseña demasiado extensa");
        }
        const usuario = userModel.findByEmail(emailNormalizado);
        if (!usuario) {
            throw new HttpError(401, "Credenciales incorrectas");
        }
        const passwordValida = await bcrypt.compare(
            password,
            usuario.contrasenaHash
        );
        if (!passwordValida) {
            throw new HttpError(401, "Credenciales incorrectas");
        }
        const token = jwt.sign(
            {
                rol: usuario.rol,
                versionCredencial: usuario.versionCredencial
            },
            JWT_SECRET,
            {
                subject: String(usuario.id),
                algorithm: JWT_ALGORITHM,
                expiresIn: JWT_EXPIRATION
            }
        );
        return {
            token,
            user: mapRowToUserSummary(usuario)
        };
            },

    async changePassword(
        id: number,
        currentPassword: string,
        newPassword: string
    ): Promise<void> {

        const usuario = userModel.findById(id);

        if (!usuario) {
            throw new HttpError(401, "Usuario no válido");
        }

        if (!currentPassword || Buffer.byteLength(currentPassword, 'utf8') > 72) {
            throw new BadRequestError("Contraseña actual inválida");
        }

        if (newPassword.length < 12 || Buffer.byteLength(newPassword, 'utf8') > 72) {
            throw new BadRequestError("Nueva contraseña inválida");
        }

        const passwordValida = await bcrypt.compare(
            currentPassword,
            usuario.contrasenaHash
        );

        if (!passwordValida) {
            throw new HttpError(401, "Credenciales incorrectas");
        }

        if (currentPassword === newPassword) {
            throw new BadRequestError("La contraseña debe ser diferente");
        }

        const nuevoHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

        const actualizado = userModel.updateCredentials(
            id,
            nuevoHash,
            usuario.versionCredencial
        );

        if (!actualizado) {
            throw new HttpError(401, "Debes iniciar sesión nuevamente");
        }
    },
    getAuthenticatedIdentity(id: number): AuthIdentity {

    const usuario = userModel.findById(id);

    if (!usuario) {
        throw new HttpError(401, "Usuario no autenticado");
    }

    return {
        id: usuario.id,
        rol: usuario.rol,
        requiereCambioContrasena: usuario.requiereCambioContrasena === 1,
        versionCredencial: usuario.versionCredencial
    };
}
};
