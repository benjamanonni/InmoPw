import { useState } from 'react';
import type { FormEvent } from 'react';
import { authService } from './authService';
import { useAuth } from './AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';

const { user, logout } = useAuth();

const navigate = useNavigate();
export default function ChangePasswordPage() {

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');

    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    if (newPassword.length < 12) {
      setError('La contraseña debe tener al menos 12 caracteres.');
      return;
    }
    setLoading(true);

    try {
      await authService.changePassword({
        currentPassword,
        newPassword
      });

      logout();
      navigate('/login', { replace: true });

    } catch (error) {
      setError(error instanceof Error
        ? error.message
        : 'Error al cambiar la contraseña');

    } finally {
      setLoading(false);
    }
    if (!user) {
    return <Navigate to="/login" replace />;
}
  }
  return (
    <main>
        <h1>Cambiar contraseña</h1>

        <form onSubmit={handleSubmit}>

            <label htmlFor="currentPassword">Contraseña actual</label>
            <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                required
            />

            <label htmlFor="newPassword">Nueva contraseña</label>
            <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                required
            />

            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Guardando...' : 'Cambiar contraseña'}
            </button>

            {error && <p role="alert">{error}</p>}

        </form>
    </main>
);
}
