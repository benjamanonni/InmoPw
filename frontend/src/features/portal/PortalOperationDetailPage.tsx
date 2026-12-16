import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import InstallmentTable from '../../components/InstallmentTable';
import { ApiError, NetworkError, isAbortError } from '../../services/httpErrors';
import {
  ETIQUETA_TIPO_OPERACION,
  formatearFechaComercial,
  formatearImporte,
} from '../../utils/commercialFormat';
import { portalService } from './portalService';
import type { ClientOperationDetail } from './types';
import './PortalPage.css';

function mensajeDeErrorPortal(error: unknown, porDefecto: string): string {
  return error instanceof ApiError || error instanceof NetworkError ? error.message : porDefecto;
}

export default function PortalOperationDetailPage() {
  const { id } = useParams();
  const operationId = Number(id);

  if (!id || !/^[0-9]+$/.test(id) || !Number.isSafeInteger(operationId) || operationId <= 0) {
    return (
      <section className="portal">
        <h1>Detalle de mi operación</h1>
        <p role="alert" className="portal__error">
          El identificador de la operación no es válido.
        </p>
        <Link to="/client" className="portal__volver">
          Volver a mis operaciones
        </Link>
      </section>
    );
  }

  return <PortalOperationDetail key={operationId} id={operationId} />;
}

function PortalOperationDetail({ id }: { id: number }) {
  const [operacion, setOperacion] = useState<ClientOperationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [puedeReintentar, setPuedeReintentar] = useState(true);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarDetalle() {
      setLoading(true);
      setError('');
      setPuedeReintentar(true);

      try {
        const detalle = await portalService.getOwnOperationById(id, controller.signal);
        if (!controller.signal.aborted) {
          setOperacion(detalle);
        }
      } catch (err) {
        if (!isAbortError(err) && !controller.signal.aborted) {
          if (err instanceof ApiError && err.status === 404) {
            setError('No encontramos la operación solicitada.');
            setPuedeReintentar(false);
          } else {
            setError(
              mensajeDeErrorPortal(err, 'No pudimos cargar el detalle de la operación.')
            );
            setPuedeReintentar(true);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    cargarDetalle();
    return () => controller.abort();
  }, [id, intento]);

  const cuotasPagadas = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'PAGADA').length
    : 0;
  const cuotasPendientes = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'PENDIENTE').length
    : 0;
  const cuotasVencidas = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'VENCIDA').length
    : 0;

  return (
    <section className="portal">
      <Link to="/client" className="portal__volver">
        Volver a mis operaciones
      </Link>

      <div aria-busy={loading}>
        {loading && <p role="status">Cargando detalle de tu operación...</p>}

        {!loading && error && (
          <div className="portal__error-carga">
            <h1>Detalle de mi operación</h1>
            <p role="alert" className="portal__error">
              {error}
            </p>
            {puedeReintentar && (
              <button
                type="button"
                className="portal__boton-secundario"
                onClick={() => setIntento((actual) => actual + 1)}
              >
                Volver a intentar
              </button>
            )}
          </div>
        )}

        {!loading && !error && operacion && (
          <>
            <header className="portal__detalle-encabezado">
              <div className="portal__titulo-grupo">
                <h1>
                  {ETIQUETA_TIPO_OPERACION[operacion.tipoOperacion]} #{operacion.id}
                </h1>
                <span
                  className={`portal__badge ${
                    operacion.fechaFinalizacion === null
                      ? 'portal__badge--abierta'
                      : 'portal__badge--cerrada'
                  }`}
                >
                  {operacion.fechaFinalizacion === null ? 'Abierta' : 'Cerrada'}
                </span>
              </div>
            </header>

            <section className="portal__card" aria-labelledby="portal-summary-title">
              <h2 id="portal-summary-title">Resumen de la operación</h2>
              <dl className="portal__detalle-lista">
                <div className="portal__dato">
                  <dt>Propiedad</dt>
                  <dd>
                    <strong>{operacion.propiedad.titulo}</strong>
                    <span className="portal__detalle-sub">
                      {operacion.propiedad.direccion}, {operacion.propiedad.localidad}
                    </span>
                  </dd>
                </div>

                <div className="portal__dato">
                  <dt>Fecha de inicio</dt>
                  <dd>{formatearFechaComercial(operacion.fechaInicio)}</dd>
                </div>

                <div className="portal__dato">
                  <dt>Fecha de finalización</dt>
                  <dd>
                    {operacion.fechaFinalizacion === null
                      ? 'En curso'
                      : formatearFechaComercial(operacion.fechaFinalizacion)}
                  </dd>
                </div>

                <div className="portal__dato">
                  <dt>Importe acordado</dt>
                  <dd>
                    <strong>{formatearImporte(operacion.importeAcordado)}</strong>
                    <span className="portal__detalle-sub">
                      {operacion.tipoOperacion === 'VENTA'
                        ? `Monto total en ${operacion.cantidadCuotas} cuotas`
                        : `Monto mensual (${operacion.cantidadCuotas} cuotas)`}
                    </span>
                  </dd>
                </div>

                <div className="portal__dato">
                  <dt>Cantidad de cuotas</dt>
                  <dd>{operacion.cantidadCuotas}</dd>
                </div>
              </dl>

              <ul className="portal__resumen-cuotas" aria-label="Resumen de cuotas">
                <li>
                  <span className="portal__badge portal__badge--cuota-pagada">
                    Pagadas: {cuotasPagadas}
                  </span>
                </li>
                <li>
                  <span className="portal__badge portal__badge--cuota-pendiente">
                    Pendientes: {cuotasPendientes}
                  </span>
                </li>
                <li>
                  <span className="portal__badge portal__badge--cuota-vencida">
                    Vencidas: {cuotasVencidas}
                  </span>
                </li>
              </ul>
            </section>

            <section className="portal__seccion" aria-labelledby="portal-installments-title">
              <h2 id="portal-installments-title">Plan de cuotas</h2>
              <InstallmentTable
                cuotas={operacion.cuotas}
                caption="Detalle de cuotas y pagos vigentes"
                columnaExtraTitulo="Pago vigente"
                renderColumnaExtra={(cuota) =>
                  cuota.pago !== null ? (
                    <div className="portal__pago-vigente">
                      <span>{formatearFechaComercial(cuota.pago.fechaPago)}</span>
                      <strong className="portal__pago-importe">
                        {formatearImporte(cuota.pago.importe)}
                      </strong>
                    </div>
                  ) : (
                    <span className="portal__sin-pago">Sin pago registrado</span>
                  )
                }
              />
            </section>
          </>
        )}
      </div>
    </section>
  );
}
