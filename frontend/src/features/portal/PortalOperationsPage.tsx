import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiError, NetworkError, isAbortError } from '../../services/httpErrors';
import {
  ETIQUETA_TIPO_OPERACION,
  formatearFechaComercial,
  formatearImporte,
} from '../../utils/commercialFormat';
import { portalService } from './portalService';
import type { ClientOperationSummary } from './types';
import './PortalPage.css';

function mensajeDeErrorPortal(error: unknown, porDefecto: string): string {
  return error instanceof ApiError || error instanceof NetworkError ? error.message : porDefecto;
}

export default function PortalOperationsPage() {
  const [operaciones, setOperaciones] = useState<ClientOperationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarOperaciones() {
      setLoading(true);
      setError('');
      try {
        const resultado = await portalService.listOwnOperations(controller.signal);
        if (!controller.signal.aborted) {
          setOperaciones(resultado);
        }
      } catch (err) {
        if (!isAbortError(err) && !controller.signal.aborted) {
          setError(mensajeDeErrorPortal(err, 'No pudimos cargar tus operaciones en este momento.'));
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
    <section className="portal">
      <header className="portal__encabezado">
        <h1>Mis operaciones</h1>
        <p className="portal__subtitulo">
          Consultá el estado y el plan de cuotas de las operaciones comerciales asociadas a tu
          cuenta.
        </p>
      </header>

      <div aria-busy={loading}>
        {loading && <p role="status">Cargando tus operaciones...</p>}

        {!loading && error && (
          <div className="portal__error-carga">
            <p role="alert" className="portal__error">
              {error}
            </p>
            <button
              type="button"
              className="portal__boton-secundario"
              onClick={() => setIntento((actual) => actual + 1)}
            >
              Volver a intentar
            </button>
          </div>
        )}

        {!loading && !error && operaciones.length === 0 && (
          <div className="portal__vacio">
            <p>Todavía no tenés operaciones comerciales registradas.</p>
          </div>
        )}

        {!loading && !error && operaciones.length > 0 && (
          <ul className="portal__lista" aria-label="Listado de tus operaciones comerciales">
            {operaciones.map((operacion) => {
              const estaCerrada = operacion.fechaFinalizacion !== null;
              const detalleImporte =
                operacion.tipoOperacion === 'VENTA'
                  ? `Total en ${operacion.cantidadCuotas} cuotas`
                  : `Mensual (${operacion.cantidadCuotas} cuotas)`;

              return (
                <li
                  key={operacion.id}
                  className={`portal__tarjeta ${
                    estaCerrada ? 'portal__tarjeta--cerrada' : ''
                  }`}
                >
                  <div className="portal__tarjeta-cabecera">
                    <div>
                      <p className="portal__tipo">
                        {ETIQUETA_TIPO_OPERACION[operacion.tipoOperacion]}
                      </p>
                      <h2 className="portal__propiedad-titulo">{operacion.propiedad.titulo}</h2>
                      <p className="portal__propiedad-ubicacion">
                        {operacion.propiedad.direccion}, {operacion.propiedad.localidad}
                      </p>
                    </div>
                    <div className="portal__estado-grupo">
                      <span
                        className={`portal__badge ${
                          estaCerrada ? 'portal__badge--cerrada' : 'portal__badge--abierta'
                        }`}
                      >
                        {estaCerrada ? 'Cerrada' : 'Abierta'}
                      </span>
                      {operacion.fechaFinalizacion && (
                        <span className="portal__detalle-sub">
                          Finalizada el {formatearFechaComercial(operacion.fechaFinalizacion)}
                        </span>
                      )}
                    </div>
                  </div>

                  <dl className="portal__datos-resumen">
                    <div className="portal__dato">
                      <dt>Fecha de inicio</dt>
                      <dd>{formatearFechaComercial(operacion.fechaInicio)}</dd>
                    </div>
                    <div className="portal__dato">
                      <dt>Importe acordado</dt>
                      <dd>
                        <strong>{formatearImporte(operacion.importeAcordado)}</strong>
                        <span className="portal__detalle-sub">{detalleImporte}</span>
                      </dd>
                    </div>
                  </dl>

                  <div className="portal__tarjeta-acciones">
                    <Link
                      to={`/client/operations/${operacion.id}`}
                      className="portal__boton"
                    >
                      Ver detalle y cuotas
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
