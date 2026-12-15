import { useParams } from 'react-router-dom';

export default function EditPropertyPage() {
  const { id } = useParams();

  return (
    <>
      <h1>Editar propiedad</h1>
      <p>ID: {id}</p>
    </>
  );
}
