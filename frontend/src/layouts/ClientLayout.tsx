import { Link, Outlet } from 'react-router-dom';

export default function ClientLayout() {
    return (
        <>
            <nav aria-label="Portal de clientes">
                <Link to="/">Inicio</Link>{' '}
                <Link to=".">Mis operaciones</Link>
            </nav>
            <Outlet />
        </>
    );
}
