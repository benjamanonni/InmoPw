import db from '../config/database.js';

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
};