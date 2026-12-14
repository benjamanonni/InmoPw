import type {
    ClientCreateInput,
    ClientCreateResult,
    UserSummary
} from '../types/user.js';

import { userModel, mapRowToUserSummary } from '../models/userModel.js';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/httpErrors.js';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from '../config/auth.js';

export const userService = {

    async createClient(datos: ClientCreateInput): Promise<ClientCreateResult> {

        // 1. Normalizar datos
        const nombre = datos.nombre.trim();
        const apellido = datos.apellido.trim();
        const email = datos.email.trim().toLowerCase();

        // 2. Validar datos
        if (!nombre || !apellido || !email) {
            throw new BadRequestError("Todos los campos son obligatorios");
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new BadRequestError("Email inválido");
        }

        // 3. Verificar email duplicado
        const usuarioExistente = userModel.findByEmail(email);

        if (usuarioExistente) {
            throw new ConflictError("El email ya está registrado");
        }

        // 4. Generar contraseña temporal y hash
        const temporaryPassword = randomBytes(18).toString('base64url');

        const contrasenaHash = await bcrypt.hash(
            temporaryPassword,
            BCRYPT_ROUNDS
        );

        // 5. Persistir cliente
        let id: number;

        try {
            id = userModel.insertClient({
                nombre,
                apellido,
                email,
                contrasenaHash
            });
        } catch (error) {
            if (
                error instanceof Error &&
                "code" in error &&
                error.code === "SQLITE_CONSTRAINT_UNIQUE"
            ) {
                throw new ConflictError("El email ya está registrado");
            }

            throw error;
        }

        // 6. Recuperar cliente creado
        const cliente = userModel.findClientById(id);

        if (!cliente) {
            throw new Error("No se pudo recuperar el cliente creado");
        }

        // 7. Construir respuesta
        return {
            user: mapRowToUserSummary(cliente),
            temporaryPassword
        };
    },
    getClientById(id: number): UserSummary {
    const cliente = userModel.findClientById(id);

    if (!cliente) {
        throw new NotFoundError("Cliente no encontrado");
    }

    return mapRowToUserSummary(cliente);
},
listClients(): UserSummary[] {
    const clientes = userModel.listClients();

    return clientes.map(mapRowToUserSummary);
},

};