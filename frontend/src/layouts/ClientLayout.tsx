import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

export default function ClientLayout() {
    const { logout } = useAuth();
    return (
        <>
            <nav aria-label="Portal de clientes">
                <Link to="/">Inicio</Link>{' '}
                <Link to=".">Mis operaciones</Link>{' '}
                <button type="button" onClick={logout}>Cerrar sesión</button>
            </nav>
            <Outlet />
        </>
    );
}
