import { Link } from 'react-router-dom';
import { ETIQUETA_ESTADO, ETIQUETA_OPERACION, formatearPrecio, urlDeImagen } from './propertyFormat';
import type { Property } from './types';

interface PropertyTableProps {
  propiedades: Property[];
}

// Tabla del listado. Solo muestra lo que recibe: no carga datos ni filtra.
// En el celular cada fila se ve como una tarjeta (ver PropertiesPage.css); data-label da el nombre de cada dato.
export default function PropertyTable({ propiedades }: PropertyTableProps) {
  return (
    <table className="property-table">
      <caption className="sr-only">Listado de propiedades</caption>
      <thead>
        <tr>
          <th scope="col">Propiedad</th>
          <th scope="col">Operación</th>
          <th scope="col">Precio</th>
          <th scope="col">Estado</th>
          <th scope="col">Destacada</th>
          <th scope="col">
            <span className="sr-only">Acciones</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {propiedades.map((propiedad) => (
          <tr key={propiedad.id} className={propiedad.activo ? undefined : 'property-table__fila--baja'}>
            <td>
              <div className="property-table__propiedad">
                <img className="property-table__foto" src={urlDeImagen(propiedad.imagenPrincipal)} alt="" loading="lazy" />
                <div>
                  <span className="property-table__titulo">{propiedad.titulo}</span>
                  <span className="property-table__detalle">
                    {propiedad.tipoPropiedad.nombre} · {propiedad.localidad}
                  </span>
                </div>
              </div>
            </td>
            <td data-label="Operación">{ETIQUETA_OPERACION[propiedad.tipoOperacion]}</td>
            <td data-label="Precio">{formatearPrecio(propiedad.precio)}</td>
            <td data-label="Estado">
              <span className="property-table__estados">
                <span className={`property-table__estado property-table__estado--${propiedad.estado.toLowerCase()}`}>
                  {ETIQUETA_ESTADO[propiedad.estado]}
                </span>
                {!propiedad.activo && <span className="property-table__estado property-table__estado--baja">Dada de baja</span>}
              </span>
            </td>
            <td data-label="Destacada">{propiedad.destacada ? 'Sí' : 'No'}</td>
            <td className="property-table__accion">
              <Link to={`/admin/properties/${propiedad.id}`} aria-label={`Ver detalle de ${propiedad.titulo}`}>
                Ver detalle
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
