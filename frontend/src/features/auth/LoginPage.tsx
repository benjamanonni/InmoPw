import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from './AuthContext';
import { authService } from './authService';
import { Navigate } from 'react-router-dom';
export default function LoginPage() {
    const { login, user } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError('');
        setLoading(true);

        try {
            await login({ email, password });

        } catch (error) {
            setError(error instanceof Error
                ? error.message
                : 'Error al iniciar sesión');

        } finally {
            setPassword('');
            setLoading(false);
        }
        if (user) {
    if (user.requiereCambioContrasena) {
        return <Navigate to="/change-password" replace />;
    }

    return <Navigate
        to={user.rol === 'ADMIN' ? '/admin' : '/client'}
        replace
    />;
}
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
                    required
                />

                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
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