import db from '../config/database.js';
import type { Payment, PaymentRow } from '../types/payment.js';

export interface PaymentInsertInput {
    cuotaId: number;
    administradorId: number;
    fechaPago: string;
    importe: number;
}

export interface PaymentVoidInput {
    fechaAnulacion: string;
    administradorAnulacionId: number;
    motivoAnulacion: string;
}

const PAYMENT_SELECT_COLUMNS = `
    id,
    cuotaId,
    administradorId,
    fechaPago,
    importe,
    fechaAnulacion,
    administradorAnulacionId,
    motivoAnulacion
`;

function mapRowToPayment(row: PaymentRow): Payment {
    return {
        id: row.id,
        cuotaId: row.cuotaId,
        administradorId: row.administradorId,
        fechaPago: row.fechaPago,
        importe: row.importe,
        fechaAnulacion: row.fechaAnulacion,
        administradorAnulacionId: row.administradorAnulacionId,
        motivoAnulacion: row.motivoAnulacion,
    };
}

export const paymentModel = {
    // Lectura base para US17 (cierre de alquiler) y US18 (liquidación automática de venta).
    // Cuenta cuántas cuotas de la operación tienen un pago vigente (fechaAnulacion IS NULL).
    countActiveByOperationId(operacionId: number): number {
        const stmt = db.prepare(`
      SELECT COUNT(DISTINCT p.cuotaId) AS cantidad
      FROM Pago p
      INNER JOIN Cuota c ON p.cuotaId = c.id
      WHERE c.operacionId = ?
        AND p.fechaAnulacion IS NULL
    `);
        const row = stmt.get(operacionId) as { cantidad: number };
        return row.cantidad;
    },

    findById(id: number): Payment | null {
        const stmt = db.prepare(`
      SELECT ${PAYMENT_SELECT_COLUMNS}
      FROM Pago
      WHERE id = ?
    `);
        const row = stmt.get(id) as PaymentRow | undefined;
        return row ? mapRowToPayment(row) : null;
    },

    findActiveByInstallmentId(cuotaId: number): Payment | null {
        const stmt = db.prepare(`
      SELECT ${PAYMENT_SELECT_COLUMNS}
      FROM Pago
      WHERE cuotaId = ?
        AND fechaAnulacion IS NULL
      LIMIT 1
    `);
        const row = stmt.get(cuotaId) as PaymentRow | undefined;
        return row ? mapRowToPayment(row) : null;
    },

    findByInstallmentId(cuotaId: number): Payment[] {
        const stmt = db.prepare(`
      SELECT ${PAYMENT_SELECT_COLUMNS}
      FROM Pago
      WHERE cuotaId = ?
      ORDER BY id ASC
    `);
        const rows = stmt.all(cuotaId) as PaymentRow[];
        return rows.map(mapRowToPayment);
    },

    insert(datos: PaymentInsertInput): number {
        const stmt = db.prepare(`
      INSERT INTO Pago (
        cuotaId,
        administradorId,
        fechaPago,
        importe,
        fechaAnulacion,
        administradorAnulacionId,
        motivoAnulacion
      ) VALUES (
        @cuotaId,
        @administradorId,
        @fechaPago,
        @importe,
        NULL,
        NULL,
        NULL
      )
    `);
        const resultado = stmt.run(datos);
        return Number(resultado.lastInsertRowid);
    },

    voidById(id: number, datos: PaymentVoidInput): boolean {
        const stmt = db.prepare(`
      UPDATE Pago
      SET
        fechaAnulacion = @fechaAnulacion,
        administradorAnulacionId = @administradorAnulacionId,
        motivoAnulacion = @motivoAnulacion
      WHERE id = @id
        AND fechaAnulacion IS NULL
    `);
        const resultado = stmt.run({ ...datos, id });
        return resultado.changes === 1;
    },
};