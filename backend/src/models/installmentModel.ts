import db from '../config/database.js';
import type { InstallmentRow } from '../types/installment.js';
import type { PlannedInstallment } from '../utils/installmentCalculator.js';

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
};