import { useParams } from 'react-router-dom';

export default function PortalOperationDetailPage() {
  const { id } = useParams();

  return (
    <>
      <h1>Detalle de mi operación</h1>
      <p>ID: {id}</p>
    </>
  );
}
