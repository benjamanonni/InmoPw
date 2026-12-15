import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import { ApiError, NetworkError } from '../../services/httpErrors';

export default function LoginPage() {
    const { login, user } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (loading) return;
        setError('');

        if (!email.trim() || !password) {
            setError('Completá todos los campos.');
            return;
        }

        setLoading(true);
        try {
            await login({ email: email.trim(), password });
        } catch (error) {
            if (error instanceof ApiError || error instanceof NetworkError) {
                setError(error.message);
            } else {
                setError('Error al iniciar sesión. Intentá nuevamente.');
            }
        } finally {
            setPassword('');
            setLoading(false);
        }
    }

    if (user) {
        if (user.requiereCambioContrasena) {
            return <Navigate to="/change-password" replace />;
        }
        return <Navigate to={user.rol === 'ADMIN' ? '/admin' : '/client'} replace />;
    }

    return (
        <main>
            <h1>Iniciar sesión</h1>
            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    autoComplete="username"
                    disabled={loading}
                    required
                />
                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={loading}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Cargando...' : 'Iniciar sesión'}
                </button>
                {error && <p role="alert">{error}</p>}
            </form>
        </main>
    );
}
