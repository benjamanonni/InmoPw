import db from '../config/database.js';
import type { Installment, InstallmentRow, InstallmentWithStatusRow } from '../types/installment.js';
import type { PlannedInstallment } from '../utils/installmentCalculator.js';

// US19: estado derivado de una cuota (Modelo de datos). PAGADA si tiene un pago vigente (sin anular);
// VENCIDA si no lo tiene y hoy es posterior al vencimiento; PENDIENTE en otro caso.
// Requiere la tabla Cuota con el alias "c" y el parámetro @hoy (AAAA-MM-DD). US20 la reutiliza para contar.
export const INSTALLMENT_STATUS_SQL = `
    CASE
        WHEN EXISTS (
            SELECT 1 FROM Pago pg
            WHERE pg.cuotaId = c.id AND pg.fechaAnulacion IS NULL
        ) THEN 'PAGADA'
        WHEN @hoy > c.fechaVencimiento THEN 'VENCIDA'
        ELSE 'PENDIENTE'
    END`;

function mapRowToInstallment(row: InstallmentWithStatusRow): Installment {
    return {
        id: row.id,
        operacionId: row.operacionId,
        numeroCuota: row.numeroCuota,
        fechaVencimiento: row.fechaVencimiento,
        importe: row.importe,
        estado: row.estado,
    };
}

export const installmentModel = {
    insertMany(operacionId: number, cuotas: readonly PlannedInstallment[]): void {
        const stmt = db.prepare(`
      INSERT INTO Cuota (
        operacionId,
        numeroCuota,
        fechaVencimiento,
        importe
      ) VALUES (
        @operacionId,
        @numeroCuota,
        @fechaVencimiento,
        @importe
      )
    `);

        for (const cuota of cuotas) {
            stmt.run({
                operacionId,
                numeroCuota: cuota.numeroCuota,
                fechaVencimiento: cuota.fechaVencimiento,
                importe: cuota.importe,
            });
        }
    },

    findById(id: number): InstallmentRow | null {
        const stmt = db.prepare(`
      SELECT
        id,
        operacionId,
        numeroCuota,
        fechaVencimiento,
        importe
      FROM Cuota
      WHERE id = ?
    `);
        const row = stmt.get(id) as InstallmentRow | undefined;
        return row ?? null;
    },

    findByOperationId(operacionId: number): InstallmentRow[] {
        const stmt = db.prepare(`
      SELECT
        id,
        operacionId,
        numeroCuota,
        fechaVencimiento,
        importe
      FROM Cuota
      WHERE operacionId = ?
      ORDER BY numeroCuota ASC
    `);
        return stmt.all(operacionId) as InstallmentRow[];
    },

    countByOperationId(operacionId: number): number {
        const stmt = db.prepare(`
      SELECT COUNT(*) AS cantidad
      FROM Cuota
      WHERE operacionId = ?
    `);
        const row = stmt.get(operacionId) as { cantidad: number };
        return row.cantidad;
    },

    // US19: cuotas de una operación con su estado calculado para la fecha "hoy"
    findByOperationIdWithStatus(operacionId: number, hoy: string): Installment[] {
        const stmt = db.prepare(`
      SELECT
        c.id,
        c.operacionId,
        c.numeroCuota,
        c.fechaVencimiento,
        c.importe,
        ${INSTALLMENT_STATUS_SQL} AS estado
      FROM Cuota c
      WHERE c.operacionId = @operacionId
      ORDER BY c.numeroCuota ASC
    `);
        const rows = stmt.all({ operacionId, hoy }) as InstallmentWithStatusRow[];
        return rows.map(mapRowToInstallment);
    },
};