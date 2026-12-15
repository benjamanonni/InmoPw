import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../../services/httpErrors';
import { clientService } from './clientService';
import type { UserSummary } from './types';
import './ClientsPage.css';

export default function ClientDetailPage() {
    const { id } = useParams();
    const clientId = Number(id);

    if (!id || !/^[0-9]+$/.test(id) || !Number.isSafeInteger(clientId) || clientId <= 0) {
        return (
            <section className="clients">
                <h1>Detalle del cliente</h1>
                <p role="alert">El identificador del cliente no es válido.</p>
                <Link to="/admin/clients">Volver al listado</Link>
            </section>
        );
    }

    // Si cambia el ID, se desmonta el detalle anterior y se consulta el nuevo.
    return <ClientDetail key={clientId} id={clientId} />;
}

function ClientDetail({ id }: { id: number }) {
    const [client, setClient] = useState<UserSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function cargarCliente() {
            try {
                const result = await clientService.getClientById(id, controller.signal);
                if (!controller.signal.aborted) setClient(result);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(error instanceof ApiError && error.status === 404
                        ? 'Cliente no encontrado.'
                        : 'No se pudo cargar el cliente.');
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        cargarCliente();
        return () => controller.abort();
    }, [id]);

    return (
        <section className="clients">
            <h1>Detalle del cliente</h1>
            <Link to="/admin/clients">Volver al listado</Link>

            <div aria-busy={loading}>
                {loading && <p role="status">Cargando cliente...</p>}
                {error && <p role="alert" className="clients__error">{error}</p>}
                {!loading && !error && client && (
                    <dl className="clients__card clients__detail">
                        <dt>ID</dt><dd>{client.id}</dd>
                        <dt>Nombre</dt><dd>{client.nombre}</dd>
                        <dt>Apellido</dt><dd>{client.apellido}</dd>
                        <dt>Correo electrónico</dt><dd>{client.email}</dd>
                        <dt>Rol</dt><dd>{client.rol}</dd>
                        <dt>Cambio de contraseña inicial</dt>
                        <dd>{client.requiereCambioContrasena ? 'Pendiente' : 'Completado'}</dd>
                    </dl>
                )}
            </div>
        </section>
    );
}
