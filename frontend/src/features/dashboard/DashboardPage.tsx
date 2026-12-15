import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DashboardStats } from './types';
import { statsService } from './statsService';
import StatCard from './StatCard';
import './DashboardPage.css';

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function cargarEstadisticas() {
            try {
                const resultado = await statsService.getStats(controller.signal);
                if (!controller.signal.aborted) {
                    setStats(resultado);
                }
            } catch {
                if (!controller.signal.aborted) {
                    setError('No se pudieron cargar las estadísticas.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        cargarEstadisticas();
        return () => controller.abort();
    }, []);

    return (
        <section className="dashboard">
            <header className="dashboard__heading">
                <h1>Panel de administración</h1>
                <p>Resumen general de la inmobiliaria</p>
            </header>

            <section aria-label="Estadísticas" aria-busy={loading}>
                {loading && <p role="status">Cargando estadísticas...</p>}
                {!loading && error && <p role="alert" className="dashboard__error">{error}</p>}
                {!loading && !error && !stats && <p>No hay datos disponibles.</p>}
                {!loading && !error && stats && <DashboardIndicators stats={stats} />}
            </section>

            <h2>Accesos rápidos</h2>
            <nav className="dashboard__quick-links" aria-label="Accesos rápidos">
                <Link to="/admin/properties">Propiedades</Link>
                <Link to="/admin/clients">Clientes</Link>
                <Link to="/admin/operations">Operaciones</Link>
            </nav>
        </section>
    );
}

function DashboardIndicators({ stats }: { stats: DashboardStats }) {
    const indicadores = [
        { title: 'Propiedades totales', value: stats.totalProperties },
        { title: 'Disponibles', value: stats.availableProperties },
        { title: 'Vendidas', value: stats.soldProperties },
        { title: 'Alquiladas', value: stats.rentedProperties },
        { title: 'Inactivas', value: stats.inactiveProperties },
        { title: 'Clientes', value: stats.totalClients },
    ];

    return (
        <>
            <h2>Propiedades y clientes</h2>
            <div className="dashboard__stats-grid">
                {indicadores.map(indicador => (
                    <StatCard
                        key={indicador.title}
                        title={indicador.title}
                        value={indicador.value}
                    />
                ))}
            </div>
            <h2>Estado de cuotas</h2>
            <div className="dashboard__stats-grid">
                <StatCard title="Pagadas" value={stats.paidInstallments} />
                <StatCard title="Pendientes" value={stats.pendingInstallments} />
                <StatCard title="Vencidas" value={stats.overdueInstallments} />
            </div>
        </>
    );
}
