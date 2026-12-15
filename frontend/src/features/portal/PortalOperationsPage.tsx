import { Link } from 'react-router-dom';

export default function PortalOperationsPage() {
  return (
    <>
      <h1>Mis operaciones</h1>
      <Link to="operations/1">Abrir ejemplo con ID 1</Link>
    </>
  );
}
