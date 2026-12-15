import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import type { UserRole } from '../features/auth/types';
const { user } = useAuth();
export default function ProtectedRoute(
    { role }: { role: UserRole }
) {
    const { user } = useAuth();

    if (!user) {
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