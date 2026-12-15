import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../../services/httpErrors';
import { clientService } from './clientService';
import type { ClientCreateResult } from './types';
import './ClientsPage.css';

export default function NewClientPage() {
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    // La contraseña temporal existe solo en el estado de esta pantalla.
    const [created, setCreated] = useState<ClientCreateResult | null>(null);
    const requestRef = useRef<AbortController | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        return () => requestRef.current?.abort();
    }, []);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (requestRef.current || created) return;

        setError('');
        const input = {
            nombre: nombre.trim(),
            apellido: apellido.trim(),
            email: email.trim().toLowerCase(),
        };

        if (!input.nombre || !input.apellido || !input.email) {
            setError('Todos los campos son obligatorios.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
            setError('Ingresá un correo válido.');
            return;
        }

        const controller = new AbortController();
        requestRef.current = controller;
        setLoading(true);

        try {
            const result = await clientService.createClient(input, controller.signal);
            if (!controller.signal.aborted) {
                setCreated(result);
                setNombre('');
                setApellido('');
                setEmail('');
            }
        } catch (error) {
            if (controller.signal.aborted) return;

            if (error instanceof ApiError && error.status === 409) {
                setError('El email ya está registrado.');
            } else if (error instanceof ApiError && error.status === 400) {
                setError('Los datos ingresados no son válidos. Revisá los campos.');
            } else {
                setError('No se pudo confirmar el alta. Revisá el listado antes de volver a intentarlo.');
            }
        } finally {
            if (requestRef.current === controller) requestRef.current = null;
            if (!controller.signal.aborted) setLoading(false);
        }
    }

    function finish() {
        setCreated(null);
        navigate('/admin/clients', { replace: true });
    }

    if (created) {
        return (
            <section className="clients">
                <h1>Cliente registrado</h1>
                <div className="clients__card clients__credential">
                    <p>{created.user.nombre} {created.user.apellido} — {created.user.email}</p>
                    <h2>Contraseña temporal</h2>
                    <p className="clients__password"><code>{created.temporaryPassword}</code></p>
                    <p>Comunicá esta contraseña al cliente por un medio privado y seguro. Deberá cambiarla al iniciar sesión.</p>
                    <p><strong>No podrás volver a consultar esta contraseña al salir de la pantalla.</strong></p>
                    <button className="clients__button" type="button" onClick={finish}>Finalizar y volver al listado</button>
                </div>
            </section>
        );
    }

    return (
        <section className="clients">
            <h1>Nuevo cliente</h1>
            <p>El sistema generará una contraseña inicial automáticamente.</p>
            <form className="clients__form" onSubmit={handleSubmit} aria-busy={loading}>
                <div className="clients__field">
                    <label htmlFor="client-nombre">Nombre</label>
                    <input id="client-nombre" value={nombre} onChange={event => setNombre(event.target.value)} required disabled={loading} />
                </div>
                <div className="clients__field">
                    <label htmlFor="client-apellido">Apellido</label>
                    <input id="client-apellido" value={apellido} onChange={event => setApellido(event.target.value)} required disabled={loading} />
                </div>
                <div className="clients__field">
                    <label htmlFor="client-email">Correo electrónico</label>
                    <input id="client-email" type="email" value={email} onChange={event => setEmail(event.target.value)} required disabled={loading} />
                </div>

                {error && <p role="alert" className="clients__error">{error}</p>}
                {loading && <p role="status">Registrando cliente. No abandones esta pantalla hasta recibir la contraseña inicial.</p>}
                <div className="clients__actions">
                    <button className="clients__button" type="submit" disabled={loading}>
                        {loading ? 'Guardando...' : 'Registrar cliente'}
                    </button>
                    {!loading && <Link to="/admin/clients">Cancelar</Link>}
                </div>
            </form>
        </section>
    );
}
