import db from '../config/database.js';
import type { Operation, OperationRow } from '../types/operation.js';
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
};