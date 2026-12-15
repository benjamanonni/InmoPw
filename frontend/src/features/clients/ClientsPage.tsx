import { Link } from 'react-router-dom';

export default function ClientsPage() {
  return (
    <>
      <h1>Clientes</h1>
      <Link to="new">Nuevo cliente</Link>{' '}
      <Link to="1">Abrir ejemplo con ID 1</Link>
    </>
  );
}
