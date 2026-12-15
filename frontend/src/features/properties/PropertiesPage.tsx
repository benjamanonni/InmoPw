import { Link } from 'react-router-dom';

export default function PropertiesPage() {
  return (
    <>
      <h1>Propiedades</h1>
      <Link to="new">Nueva propiedad</Link>{' '}
      <Link to="1">Abrir ejemplo con ID 1</Link>
    </>
  );
}
