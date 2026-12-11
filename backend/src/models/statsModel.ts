import db from '../config/database.js';
import type { DashboardStats } from '../types/stats.js';
import { INSTALLMENT_STATUS_SQL } from './installmentModel.js';

// Todas las métricas en una sola consulta (una lectura consistente). Las cuatro categorías de
// propiedades son disjuntas: disponibles, vendidas y alquiladas cuentan solo activas; inactivas,
// las dadas de baja en cualquier estado. Las cuotas se clasifican con la expresión de US19.
export const statsModel = {
    getDashboardStats(hoy: string): DashboardStats {
        const stmt = db.prepare(`
            SELECT
                (SELECT COUNT(*) FROM Propiedad) AS totalProperties,
                (SELECT COUNT(*) FROM Propiedad WHERE activo = 1 AND estado = 'DISPONIBLE') AS availableProperties,
                (SELECT COUNT(*) FROM Propiedad WHERE activo = 1 AND estado = 'VENDIDA') AS soldProperties,
                (SELECT COUNT(*) FROM Propiedad WHERE activo = 1 AND estado = 'ALQUILADA') AS rentedProperties,
                (SELECT COUNT(*) FROM Propiedad WHERE activo = 0) AS inactiveProperties,
                (SELECT COUNT(*) FROM Usuario WHERE rol = 'CLIENTE') AS totalClients,
                (SELECT COUNT(*) FROM Cuota c WHERE ${INSTALLMENT_STATUS_SQL} = 'PENDIENTE') AS pendingInstallments,
                (SELECT COUNT(*) FROM Cuota c WHERE ${INSTALLMENT_STATUS_SQL} = 'VENCIDA') AS overdueInstallments,
                (SELECT COUNT(*) FROM Cuota c WHERE ${INSTALLMENT_STATUS_SQL} = 'PAGADA') AS paidInstallments
        `);
        return stmt.get({ hoy }) as DashboardStats;
    },
};
