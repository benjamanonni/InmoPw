import db from '../config/database.js';
import type { UserRow, UserSummary, ClientCreateInput } from '../types/user.js';

interface AdminCreateInput {
    nombre: string;
    apellido: string;
    email: string;
    contrasenaHash: string;
}
interface ClientInsertInput extends ClientCreateInput {
    contrasenaHash: string;
}

export function mapRowToUserSummary(row: UserRow): UserSummary {
    return {
        id: row.id,
        nombre: row.nombre,
        apellido: row.apellido,
        email: row.email,
        rol: row.rol,
        requiereCambioContrasena: row.requiereCambioContrasena === 1
    };
}

export const userModel = {
    findByEmail(email: string): UserRow | null {
        const stmt = db.prepare(`
            SELECT * FROM Usuario
            WHERE email = ?
        `);
        const row = stmt.get(email) as UserRow | undefined;
        return row ?? null;
    },
    findById(id: number): UserRow | null {
        const stmt = db.prepare(`
            SELECT * FROM Usuario
            WHERE id = ?
        `);
        const row = stmt.get(id) as UserRow | undefined;
        return row ?? null;
    },

insertAdmin(datos: AdminCreateInput): number | null {
    const stmt = db.prepare(`
        INSERT INTO Usuario (
            nombre,
            apellido,
            email,
            contrasenaHash,
            rol,
            requiereCambioContrasena,
            versionCredencial
        )
        SELECT
            @nombre,
            @apellido,
            @email,
            @contrasenaHash,
            'ADMIN',
            1,
            1
        WHERE NOT EXISTS (
            SELECT 1 FROM Usuario
            WHERE rol = 'ADMIN'
        )
    `);

    const resultado = stmt.run(datos);

    if (resultado.changes === 0) {
        return null;
    }

    return Number(resultado.lastInsertRowid);
},
updateCredentials(
    id: number,
    nuevoHash: string,
    versionAnterior: number
): boolean {

    const stmt = db.prepare(`
        UPDATE Usuario
        SET contrasenaHash = ?,
            requiereCambioContrasena = 0,
            versionCredencial = versionCredencial + 1
        WHERE id = ?
        AND versionCredencial = ?
    `);

    const resultado = stmt.run(nuevoHash, id, versionAnterior);

    return resultado.changes === 1;
},
findClientById(id: number): UserRow | null {
    const stmt = db.prepare(`
        SELECT * FROM Usuario
        WHERE id = ? AND rol = 'CLIENTE'
    `);

    const row = stmt.get(id) as UserRow | undefined;

    return row ?? null;
},
listClients(): UserRow[] {
    const stmt = db.prepare(`
        SELECT * FROM Usuario
        WHERE rol = 'CLIENTE'
        ORDER BY id DESC
    `);

    return stmt.all() as UserRow[];
},
insertClient(datos: ClientInsertInput): number {

    const stmt = db.prepare(`
        INSERT INTO Usuario (
            nombre,
            apellido,
            email,
            contrasenaHash,
            rol,
            requiereCambioContrasena,
            versionCredencial
        )
        VALUES (
            @nombre,
            @apellido,
            @email,
            @contrasenaHash,
            'CLIENTE',
            1,
            1
        )
    `);

    const resultado = stmt.run(datos);

    return Number(resultado.lastInsertRowid);
},
}