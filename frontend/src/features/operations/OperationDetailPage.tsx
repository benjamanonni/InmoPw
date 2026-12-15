import { useParams } from 'react-router-dom';

export default function OperationDetailPage() {
  const { id } = useParams();

  return (
    <>
      <h1>Detalle de la operación comercial</h1>
      <p>ID: {id}</p>
    </>
  );
}
