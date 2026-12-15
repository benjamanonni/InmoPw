import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth';
import { ApiError, NetworkError } from '../../services/httpErrors';

export default function ChangePasswordPage() {
    const { user, logout, changePassword } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (loading) return;
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        if (newPassword.length < 12) {
            setError('La contraseña debe tener al menos 12 caracteres.');
            return;
        }

        if (new TextEncoder().encode(newPassword).length > 72) {
            setError('La nueva contraseña no debe superar 72 bytes.');
            return;
        }

        if (currentPassword === newPassword) {
            setError('La nueva contraseña debe ser diferente de la actual.');
            return;
        }

        setLoading(true);
        try {
            await changePassword({ currentPassword, newPassword });
        } catch (error) {
            if (error instanceof ApiError || error instanceof NetworkError) {
                setError(error.message);
            } else {
                setError('Error al cambiar la contraseña. Intentá nuevamente.');
            }
        } finally {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setLoading(false);
        }
    }

    if (!user) return <Navigate to="/login" replace />;

    return (
        <main>
            <h1>Cambiar contraseña</h1>
            {user.requiereCambioContrasena && (
                <p>Debés cambiar tu contraseña antes de acceder a tu cuenta.</p>
            )}
            <form onSubmit={handleSubmit}>
                <label htmlFor="currentPassword">Contraseña actual</label>
                <input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    disabled={loading}
                    required
                />
                <label htmlFor="newPassword">Nueva contraseña</label>
                <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                    minLength={12}
                    required
                />
                <label htmlFor="confirmPassword">Confirmar contraseña</label>
                <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    disabled={loading}
                    required
                />
                <button type="submit" disabled={loading}>
                    {loading ? 'Guardando...' : 'Cambiar contraseña'}
                </button>
                {error && <p role="alert">{error}</p>}
            </form>
            <button type="button" onClick={logout} disabled={loading}>Cerrar sesión</button>
        </main>
    );
}
