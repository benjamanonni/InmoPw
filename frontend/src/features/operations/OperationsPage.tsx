import { Link } from 'react-router-dom';

export default function OperationsPage() {
  return (
    <>
      <h1>Operaciones comerciales</h1>
      <Link to="new">Nueva operación</Link>{' '}
      <Link to="1">Abrir ejemplo con ID 1</Link>
    </>
  );
}
