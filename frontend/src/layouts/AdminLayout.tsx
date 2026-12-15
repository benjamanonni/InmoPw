import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';

export default function AdminLayout() {
    const { logout } = useAuth();
    return (
        <>
            <nav aria-label="Administración">
                <Link to="/">Inicio</Link>{' '}
                <Link to=".">Panel</Link>{' '}
                <Link to="properties">Propiedades</Link>{' '}
                <Link to="clients">Clientes</Link>{' '}
                <Link to="operations">Operaciones</Link>{' '}
                <button type="button" onClick={logout}>Cerrar sesión</button>
            </nav>
            <Outlet />
        </>
    );
}
