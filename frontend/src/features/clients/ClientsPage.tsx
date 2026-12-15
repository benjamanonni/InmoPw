import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { clientService } from './clientService';
import type { UserSummary } from './types';
import './ClientsPage.css';

export default function ClientsPage() {
    const [clients, setClients] = useState<UserSummary[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function cargarClientes() {
            try {
                const result = await clientService.listClients(controller.signal);
                if (!controller.signal.aborted) setClients(result);
            } catch {
                if (!controller.signal.aborted) setError('No se pudieron cargar los clientes.');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        cargarClientes();
        return () => controller.abort();
    }, []);

    const query = search.trim().toLowerCase();
    const filteredClients = clients.filter(client =>
        `${client.nombre} ${client.apellido} ${client.email}`.toLowerCase().includes(query)
    );

    return (
        <section className="clients">
            <h1>Clientes</h1>
            <Link className="clients__button" to="/admin/clients/new">Nuevo cliente</Link>

            <div className="clients__field">
                <label htmlFor="client-search">Buscar por nombre, apellido o correo</label>
                <input
                    id="client-search"
                    type="search"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Buscar cliente"
                />
            </div>

            <div aria-busy={loading}>
                {loading && <p role="status">Cargando clientes...</p>}
                {error && <p role="alert" className="clients__error">{error}</p>}
                {!loading && !error && filteredClients.length === 0 && (
                    <p>{clients.length === 0 ? 'Todavía no hay clientes registrados.' : 'No se encontraron clientes.'}</p>
                )}

                {!loading && !error && filteredClients.length > 0 && (
                    <ul className="clients__list">
                        {filteredClients.map(client => (
                            <li key={client.id} className="clients__card">
                                <h2>{client.nombre} {client.apellido}</h2>
                                <p>{client.email}</p>
                                <Link to={`/admin/clients/${client.id}`}>Ver detalle de {client.nombre} {client.apellido}</Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </section>
    );
}
