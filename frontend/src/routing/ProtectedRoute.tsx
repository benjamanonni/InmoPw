import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import type { UserRole } from '../features/auth/types';

export default function ProtectedRoute({ role }: { role: UserRole }) {
    const { user, token } = useAuth();

    if (!user || !token) {
        return <Navigate to="/login" replace />;
    }

    if (user.requiereCambioContrasena) {
        return <Navigate to="/change-password" replace />;
    }

    if (user.rol !== role) {
        return <Navigate to={user.rol === 'ADMIN' ? '/admin' : '/client'} replace />;
    }

    return <Outlet />;
}
