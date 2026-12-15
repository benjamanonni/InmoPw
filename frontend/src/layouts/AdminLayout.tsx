import { Link, Outlet } from 'react-router-dom';

export default function AdminLayout() {
    return (
        <>
            <nav aria-label="Administración">
                <Link to="/">Inicio</Link>{' '}
                <Link to=".">Panel</Link>{' '}
                <Link to="properties">Propiedades</Link>{' '}
                <Link to="clients">Clientes</Link>{' '}
                <Link to="operations">Operaciones</Link>
            </nav>
            <Outlet />
        </>
    );
}
