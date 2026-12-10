
import 'dotenv/config';
import bcrypt from 'bcrypt';
import { BCRYPT_ROUNDS } from './auth.js';
import { userModel } from '../models/userModel.js';

async function initAdmin(): Promise<void> {
    const nombre = process.env.ADMIN_NOMBRE?.trim();
    const apellido = process.env.ADMIN_APELLIDO?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("ADMIN_EMAIL inválido");
    }
    const usuarioExistente = userModel.findByEmail(email);
    if (usuarioExistente) {
        if (usuarioExistente.rol === "ADMIN") {
            console.log("El administrador ya existe");
            return;
        }
        throw new Error("El email pertenece a otro usuario");
    }
    if (!nombre || !apellido || !password) {
        throw new Error("Faltan credenciales del administrador");
    }

    if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new Error("La contraseña no cumple la política de seguridad");
    }

    const contrasenaHash = await bcrypt.hash(
        password,
        BCRYPT_ROUNDS
    );

    const id = userModel.insertAdmin({
        nombre,
        apellido,
        email,
        contrasenaHash
    });

    if (id === null) {
        throw new Error("Ya existe un administrador");
    }

    console.log(`Administrador creado correctamente. ID: ${id}`);
}

initAdmin().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Error de inicialización");
    process.exitCode = 1;
});
