import db from '../config/database.js';
import type {
    AdminOperationSummary,
    ClientOperationSummary,
    Operation,
    OperationRow,
} from '../types/operation.js';
import type { OperationType } from '../types/property.js';

export interface OperationInsertInput {
    propiedadId: number;
    clienteId: number;
    tipoOperacion: OperationType;
    fechaInicio: string;
    importeAcordado: number;
    cantidadCuotas: number;
}

function mapRowToOperation(row: OperationRow): Operation {
    return {
        id: row.id,
        propiedadId: row.propiedadId,
        clienteId: row.clienteId,
        tipoOperacion: row.tipoOperacion,
        fechaInicio: row.fechaInicio,
        fechaFinalizacion: row.fechaFinalizacion,
        importeAcordado: row.importeAcordado,
        cantidadCuotas: row.cantidadCuotas,
    };
}

// US19: operación + datos actuales de su propiedad (y del cliente, para el ADMIN), en una sola fila.
interface OperationWithReferencesRow extends OperationRow {
    propiedadTitulo: string;
    propiedadLocalidad: string;
    propiedadDireccion: string;
}

interface AdminOperationRow extends OperationWithReferencesRow {
    clienteNombre: string;
    clienteApellido: string;
}

const OPERATION_WITH_PROPERTY_COLUMNS = `
    o.id, o.propiedadId, o.clienteId, o.tipoOperacion, o.fechaInicio, o.fechaFinalizacion,
    o.importeAcordado, o.cantidadCuotas,
    p.titulo AS propiedadTitulo, p.localidad AS propiedadLocalidad, p.direccion AS propiedadDireccion`;

const ADMIN_OPERATION_SELECT = `
    SELECT ${OPERATION_WITH_PROPERTY_COLUMNS}, u.nombre AS clienteNombre, u.apellido AS clienteApellido
    FROM OperacionComercial o
    INNER JOIN Propiedad p ON o.propiedadId = p.id
    INNER JOIN Usuario u ON o.clienteId = u.id`;

const CLIENT_OPERATION_SELECT = `
    SELECT ${OPERATION_WITH_PROPERTY_COLUMNS}
    FROM OperacionComercial o
    INNER JOIN Propiedad p ON o.propiedadId = p.id`;

function mapRowToClientSummary(row: OperationWithReferencesRow): ClientOperationSummary {
    return {
        ...mapRowToOperation(row),
        propiedad: {
            id: row.propiedadId,
            titulo: row.propiedadTitulo,
            localidad: row.propiedadLocalidad,
            direccion: row.propiedadDireccion,
        },
    };
}

function mapRowToAdminSummary(row: AdminOperationRow): AdminOperationSummary {
    return {
        ...mapRowToClientSummary(row),
        cliente: {
            id: row.clienteId,
            nombre: row.clienteNombre,
            apellido: row.clienteApellido,
        },
    };
}

export const operationModel = {
    findById(id: number): Operation | null {
        const stmt = db.prepare(`
      SELECT
        id,
        propiedadId,
        clienteId,
        tipoOperacion,
        fechaInicio,
        fechaFinalizacion,
        importeAcordado,
        cantidadCuotas
      FROM OperacionComercial
      WHERE id = ?
    `);
        const row = stmt.get(id) as OperationRow | undefined;
        return row ? mapRowToOperation(row) : null;
    },

    hasOpenForProperty(propiedadId: number): boolean {
        const stmt = db.prepare(`
      SELECT 1 AS existe
      FROM OperacionComercial
      WHERE propiedadId = ?
        AND fechaFinalizacion IS NULL
      LIMIT 1
    `);
        return stmt.get(propiedadId) !== undefined;
    },

    hasAnyForProperty(propiedadId: number): boolean {
        const stmt = db.prepare(`
      SELECT 1 AS existe
      FROM OperacionComercial
      WHERE propiedadId = ?
      LIMIT 1
    `);
        return stmt.get(propiedadId) !== undefined;
    },

    insert(datos: OperationInsertInput): number {
        const stmt = db.prepare(`
      INSERT INTO OperacionComercial (
        propiedadId,
        clienteId,
        tipoOperacion,
        fechaInicio,
        fechaFinalizacion,
        importeAcordado,
        cantidadCuotas
      ) VALUES (
        @propiedadId,
        @clienteId,
        @tipoOperacion,
        @fechaInicio,
        NULL,
        @importeAcordado,
        @cantidadCuotas
      )
    `);
        const resultado = stmt.run(datos);
        return Number(resultado.lastInsertRowid);
    },

    close(id: number, fechaFinalizacion: string): boolean {
        const stmt = db.prepare(`
      UPDATE OperacionComercial
      SET fechaFinalizacion = ?
      WHERE id = ?
        AND fechaFinalizacion IS NULL
    `);
        const resultado = stmt.run(fechaFinalizacion, id);
        return resultado.changes === 1;
    },

    // US19: listado del ADMIN (todas las operaciones, la más nueva primero)
    findAllAdmin(): AdminOperationSummary[] {
        const stmt = db.prepare(`${ADMIN_OPERATION_SELECT} ORDER BY o.id DESC`);
        const rows = stmt.all() as AdminOperationRow[];
        return rows.map(mapRowToAdminSummary);
    },

    // US19: una operación para el detalle del ADMIN
    findByIdAdmin(id: number): AdminOperationSummary | null {
        const stmt = db.prepare(`${ADMIN_OPERATION_SELECT} WHERE o.id = ?`);
        const row = stmt.get(id) as AdminOperationRow | undefined;
        return row ? mapRowToAdminSummary(row) : null;
    },

    // US19: operaciones propias de un cliente (portal /api/me)
    findAllByClient(clienteId: number): ClientOperationSummary[] {
        const stmt = db.prepare(`${CLIENT_OPERATION_SELECT} WHERE o.clienteId = ? ORDER BY o.id DESC`);
        const rows = stmt.all(clienteId) as OperationWithReferencesRow[];
        return rows.map(mapRowToClientSummary);
    },

    // US19: una operación solo si es del cliente; si es ajena o no existe, null (→ 404)
    findByIdForClient(id: number, clienteId: number): ClientOperationSummary | null {
        const stmt = db.prepare(`${CLIENT_OPERATION_SELECT} WHERE o.id = ? AND o.clienteId = ?`);
        const row = stmt.get(id, clienteId) as OperationWithReferencesRow | undefined;
        return row ? mapRowToClientSummary(row) : null;
    },
};