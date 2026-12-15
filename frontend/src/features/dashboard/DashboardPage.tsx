import StatCard from './StatCard';
import { useState, useEffect } from 'react';
import type { DashboardStats } from './types';
import { statsService } from './statsService';
import { Link } from 'react-router-dom';
export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');
  useEffect(() => {

    async function cargarEstadisticas() {
        try {
            const resultado = await statsService.getStats();
            setStats(resultado);

        } catch {
            setError('No se pudieron cargar las estadísticas.');

        } finally {
            setLoading(false);
        }
    }

    cargarEstadisticas();
if (loading) {
    return <p>Cargando estadísticas...</p>;
}

if (error) {
    return <p role="alert">{error}</p>;
}

if (!stats) {
    return <p>No hay datos disponibles.</p>;
}
}, []);
const indicadores = [
    { title: 'Propiedades totales', value: stats.totalProperties },
    { title: 'Disponibles', value: stats.availableProperties },
    { title: 'Vendidas', value: stats.soldProperties },
    { title: 'Alquiladas', value: stats.rentedProperties },
    { title: 'Inactivas', value: stats.inactiveProperties },
    { title: 'Clientes', value: stats.totalClients }
];

return (
  
    <section>
        <h1>Panel de administración</h1>

        <div className="stats-grid">
            {indicadores.map(indicador => (
                <StatCard
                    key={indicador.title}
                    title={indicador.title}
                    value={indicador.value}
                />
            ))}
        </div>
        <h2>Estado de cuotas</h2>

<div className="stats-grid">
    <StatCard
        title="Pagadas"
        value={stats.paidInstallments}
    />

    <StatCard
        title="Pendientes"
        value={stats.pendingInstallments}
    />

    <StatCard
        title="Vencidas"
        value={stats.overdueInstallments}
    />
</div>
<h2>Accesos rápidos</h2>

<nav className="quick-links" aria-label="Accesos rápidos">
    <Link to="/admin/properties">Propiedades</Link>
    <Link to="/admin/clients">Clientes</Link>
    <Link to="/admin/operations">Operaciones</Link>
</nav>
    </section>
);
}