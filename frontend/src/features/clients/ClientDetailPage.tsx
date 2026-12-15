import { useParams } from 'react-router-dom';

export default function ClientDetailPage() {
  const { id } = useParams();

  return (
    <>
      <h1>Detalle del cliente</h1>
      <p>ID: {id}</p>
    </>
  );
}
