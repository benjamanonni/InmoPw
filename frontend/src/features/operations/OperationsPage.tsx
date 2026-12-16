import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { isAbortError } from '../../services/httpErrors';
import {
  ETIQUETA_TIPO_OPERACION,
  formatearFechaComercial,
  formatearImporte,
  mensajeDeError,
} from './operationFormat';
import { operationService } from './operationService';
import type { AdminOperationSummary } from './types';
import './OperationsPage.css';

export default function OperationsPage() {
  const [operaciones, setOperaciones] = useState<AdminOperationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarOperaciones() {
      setLoading(true);
      setError('');
      try {
        const resultado = await operationService.list(controller.signal);
        if (!controller.signal.aborted) {
          setOperaciones(resultado);
        }
      } catch (err) {
        if (!isAbortError(err) && !controller.signal.aborted) {
          setError(mensajeDeError(err, 'No se pudieron cargar las operaciones comerciales.'));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    cargarOperaciones();
    return () => controller.abort();
  }, [intento]);

  return (
    <section className="operations">
      <header className="operations__encabezado">
        <h1>Operaciones comerciales</h1>
        <Link to="/admin/operations/new" className="operations__boton">
          Nueva operación
        </Link>
      </header>

      <div aria-busy={loading}>
        {loading && <p role="status">Cargando operaciones comerciales...</p>}

        {!loading && error && (
          <div className="operations__error-carga">
            <p role="alert" className="operations__error">
              {error}
            </p>
            <button
              type="button"
              className="operations__boton-secundario"
              onClick={() => setIntento((actual) => actual + 1)}
            >
              Volver a intentar
            </button>
          </div>
        )}

        {!loading && !error && operaciones.length === 0 && (
          <div className="operations__vacio">
            <p>Todavía no hay operaciones registradas.</p>
          </div>
        )}

        {!loading && !error && operaciones.length > 0 && (
          <table className="operation-table">
            <caption className="sr-only">Listado de operaciones comerciales</caption>
            <thead>
              <tr>
                <th scope="col">Propiedad</th>
                <th scope="col">Cliente</th>
                <th scope="col">Tipo</th>
                <th scope="col">Inicio</th>
                <th scope="col">Importe acordado</th>
                <th scope="col">Estado</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {operaciones.map((operacion) => {
                const estaCerrada = operacion.fechaFinalizacion !== null;
                const detalleImporte =
                  operacion.tipoOperacion === 'VENTA'
                    ? `Total en ${operacion.cantidadCuotas} cuotas`
                    : `Mensual (${operacion.cantidadCuotas} cuotas)`;

                return (
                  <tr
                    key={operacion.id}
                    className={estaCerrada ? 'operation-table__fila--cerrada' : undefined}
                  >
                    <td data-label="Propiedad">
                      <div className="operation-table__celda-doble">
                        <span className="operation-table__titulo">
                          {operacion.propiedad.titulo}
                        </span>
                        <span className="operation-table__detalle">
                          {operacion.propiedad.localidad}
                        </span>
                      </div>
                    </td>
                    <td data-label="Cliente">
                      {operacion.cliente.nombre} {operacion.cliente.apellido}
                    </td>
                    <td data-label="Tipo">
                      {ETIQUETA_TIPO_OPERACION[operacion.tipoOperacion]}
                    </td>
                    <td data-label="Inicio">
                      {formatearFechaComercial(operacion.fechaInicio)}
                    </td>
                    <td data-label="Importe acordado">
                      <div className="operation-table__celda-doble">
                        <span className="operation-table__titulo">
                          {formatearImporte(operacion.importeAcordado)}
                        </span>
                        <span className="operation-table__detalle">{detalleImporte}</span>
                      </div>
                    </td>
                    <td data-label="Estado">
                      <div className="operation-table__estado-grupo">
                        <span
                          className={`operations__badge ${
                            estaCerrada
                              ? 'operations__badge--cerrada'
                              : 'operations__badge--abierta'
                          }`}
                        >
                          {estaCerrada ? 'Cerrada' : 'Abierta'}
                        </span>
                        {operacion.fechaFinalizacion && (
                          <span className="operation-table__detalle">
                            {formatearFechaComercial(operacion.fechaFinalizacion)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="operation-table__accion">
                      <Link to={`/admin/operations/${operacion.id}`}>Ver detalle</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
