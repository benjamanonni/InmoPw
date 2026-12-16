import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ApiError, isAbortError } from '../../services/httpErrors';
import AdminInstallmentsPanel from '../payments/AdminInstallmentsPanel';
import {
  ETIQUETA_TIPO_OPERACION,
  formatearFechaComercial,
  formatearImporte,
  mensajeDeError,
} from './operationFormat';
import { operationService } from './operationService';
import type { AdminOperationDetail } from './types';
import './OperationsPage.css';

interface LocationStateConAviso {
  aviso?: unknown;
}

function leerAvisoDeEstado(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'aviso' in state) {
    const { aviso } = state as LocationStateConAviso;
    if (typeof aviso === 'string' && aviso.trim() !== '') {
      return aviso;
    }
  }
  return '';
}

export default function OperationDetailPage() {
  const { id } = useParams();
  const operationId = Number(id);

  if (!id || !/^[0-9]+$/.test(id) || !Number.isSafeInteger(operationId) || operationId <= 0) {
    return (
      <section className="operations">
        <h1>Detalle de la operación comercial</h1>
        <p role="alert" className="operations__error">
          El identificador de la operación no es válido.
        </p>
        <Link to="/admin/operations" className="operations__volver">
          Volver al listado
        </Link>
      </section>
    );
  }

  return <OperationDetail key={operationId} id={operationId} />;
}

function OperationDetail({ id }: { id: number }) {
  const location = useLocation();
  const [operacion, setOperacion] = useState<AdminOperationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [puedeReintentarCarga, setPuedeReintentarCarga] = useState(true);
  const [intentoCarga, setIntentoCarga] = useState(0);

  const [aviso, setAviso] = useState(() => leerAvisoDeEstado(location.state));
  const [avisoRecargaFallida, setAvisoRecargaFallida] = useState('');
  const [recargandoDetalle, setRecargandoDetalle] = useState(false);

  const [confirmandoCierre, setConfirmandoCierre] = useState(false);
  const [cerrando, setCerrando] = useState(false);
  const [errorCierre, setErrorCierre] = useState('');

  const montadoRef = useRef(true);
  const cerrandoRef = useRef(false);
  const refetchControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
      refetchControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarDetalle() {
      setLoading(true);
      setLoadError('');
      setPuedeReintentarCarga(true);

      try {
        const detalle = await operationService.getById(id, controller.signal);
        if (!controller.signal.aborted) {
          setOperacion(detalle);
          setAvisoRecargaFallida('');
        }
      } catch (err) {
        if (!isAbortError(err) && !controller.signal.aborted) {
          if (err instanceof ApiError && err.status === 404) {
            setLoadError('Operación no encontrada.');
            setPuedeReintentarCarga(false);
          } else {
            setLoadError(mensajeDeError(err, 'No se pudo cargar el detalle de la operación.'));
            setPuedeReintentarCarga(true);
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
  }, [id, intentoCarga]);

  async function recargarDetalleActual() {
    refetchControllerRef.current?.abort();
    const controller = new AbortController();
    refetchControllerRef.current = controller;
    setRecargandoDetalle(true);

    try {
      const detalleActualizado = await operationService.getById(id, controller.signal);
      if (!controller.signal.aborted && montadoRef.current) {
        setOperacion(detalleActualizado);
        setAvisoRecargaFallida('');
      }
    } catch (refetchError) {
      if (!isAbortError(refetchError) && !controller.signal.aborted && montadoRef.current) {
        setAvisoRecargaFallida(
          `${mensajeDeError(
            refetchError,
            'El cambio se guardó en el servidor, pero no se pudo actualizar el detalle.'
          )} Podés reconsultar el detalle sin volver a enviar la acción.`
        );
      }
    } finally {
      if (refetchControllerRef.current === controller) {
        refetchControllerRef.current = null;
        if (montadoRef.current) {
          setRecargandoDetalle(false);
        }
      }
    }
  }

  async function handlePaymentMutated(mensajeExito: string) {
    setErrorCierre('');
    setAviso(mensajeExito);
    setAvisoRecargaFallida('');
    await recargarDetalleActual();
  }

  async function handleConfirmarCierre() {
    if (!operacion || cerrandoRef.current) {
      return;
    }

    cerrandoRef.current = true;
    setCerrando(true);
    setErrorCierre('');
    setAvisoRecargaFallida('');

    try {
      const cerrada = await operationService.closeRental(operacion.id);
      if (!montadoRef.current) {
        return;
      }

      setConfirmandoCierre(false);

      // Recargamos el detalle completo; si el refetch falla, conservamos el cierre aplicado (DT-S3-07).
      try {
        const detalleActualizado = await operationService.getById(operacion.id);
        if (montadoRef.current) {
          setOperacion(detalleActualizado);
          setAviso('Alquiler cerrado correctamente. La propiedad volvió a estado disponible.');
        }
      } catch (refetchError) {
        if (montadoRef.current) {
          setOperacion((actual) => (actual ? { ...actual, ...cerrada } : actual));
          setAviso('El alquiler se cerró correctamente en el servidor.');
          setAvisoRecargaFallida(
            `${mensajeDeError(
              refetchError,
              'No se pudo actualizar el detalle completo.'
            )} Podés recargar el detalle sin volver a enviar el cierre.`
          );
        }
      }
    } catch (err) {
      if (montadoRef.current) {
        setErrorCierre(mensajeDeError(err, 'No se pudo cerrar el alquiler.'));
      }
    } finally {
      cerrandoRef.current = false;
      if (montadoRef.current) {
        setCerrando(false);
      }
    }
  }

  const cuotasPagadas = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'PAGADA').length
    : 0;
  const cuotasPendientes = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'PENDIENTE').length
    : 0;
  const cuotasVencidas = operacion
    ? operacion.cuotas.filter((cuota) => cuota.estado === 'VENCIDA').length
    : 0;

  const esAlquilerAbierto =
    operacion !== null &&
    operacion.tipoOperacion === 'ALQUILER' &&
    operacion.fechaFinalizacion === null;

  return (
    <section className="operations">
      <Link to="/admin/operations" className="operations__volver">
        Volver al listado
      </Link>

      <div aria-busy={loading}>
        {loading && <p role="status">Cargando detalle de la operación...</p>}

        {!loading && loadError && (
          <div className="operations__error-carga">
            <h1>Detalle de la operación comercial</h1>
            <p role="alert" className="operations__error">
              {loadError}
            </p>
            {puedeReintentarCarga && (
              <button
                type="button"
                className="operations__boton-secundario"
                onClick={() => setIntentoCarga((actual) => actual + 1)}
              >
                Volver a intentar
              </button>
            )}
          </div>
        )}

        {!loading && !loadError && operacion && (
          <>
            <header className="operations__encabezado">
              <div className="operations__titulo-grupo">
                <h1>
                  {ETIQUETA_TIPO_OPERACION[operacion.tipoOperacion]} #{operacion.id}
                </h1>
                <span
                  className={`operations__badge ${
                    operacion.fechaFinalizacion === null
                      ? 'operations__badge--abierta'
                      : 'operations__badge--cerrada'
                  }`}
                >
                  {operacion.fechaFinalizacion === null ? 'Abierta' : 'Cerrada'}
                </span>
              </div>
            </header>

            {aviso && (
              <p role="status" className="operations__aviso">
                {aviso}
              </p>
            )}

            {avisoRecargaFallida && (
              <div className="operations__error-carga operations__nota">
                <p role="alert" className="operations__error">
                  {avisoRecargaFallida}
                </p>
                <button
                  type="button"
                  className="operations__boton-secundario"
                  disabled={recargandoDetalle}
                  onClick={() => void recargarDetalleActual()}
                >
                  {recargandoDetalle ? 'Reconsultando...' : 'Reconsultar detalle'}
                </button>
              </div>
            )}

            <section className="operations__card" aria-labelledby="operation-summary-title">
              <h2 id="operation-summary-title">Resumen de la operación</h2>
              <dl className="operations__detalle-lista">
                <div className="operations__detalle-item">
                  <dt>Propiedad</dt>
                  <dd>
                    <Link to={`/admin/properties/${operacion.propiedad.id}`}>
                      {operacion.propiedad.titulo}
                    </Link>
                    <span className="operations__detalle-sub">
                      {operacion.propiedad.direccion}, {operacion.propiedad.localidad}
                    </span>
                  </dd>
                </div>

                <div className="operations__detalle-item">
                  <dt>Cliente</dt>
                  <dd>
                    <Link to={`/admin/clients/${operacion.cliente.id}`}>
                      {operacion.cliente.nombre} {operacion.cliente.apellido}
                    </Link>
                  </dd>
                </div>

                <div className="operations__detalle-item">
                  <dt>Fecha de inicio</dt>
                  <dd>{formatearFechaComercial(operacion.fechaInicio)}</dd>
                </div>

                <div className="operations__detalle-item">
                  <dt>Fecha de finalización</dt>
                  <dd>
                    {operacion.fechaFinalizacion === null
                      ? 'En curso'
                      : formatearFechaComercial(operacion.fechaFinalizacion)}
                  </dd>
                </div>

                <div className="operations__detalle-item">
                  <dt>Importe acordado</dt>
                  <dd>
                    <strong>{formatearImporte(operacion.importeAcordado)}</strong>
                    <span className="operations__detalle-sub">
                      {operacion.tipoOperacion === 'VENTA'
                        ? `Monto total en ${operacion.cantidadCuotas} cuotas`
                        : `Monto mensual (${operacion.cantidadCuotas} cuotas)`}
                    </span>
                  </dd>
                </div>

                <div className="operations__detalle-item">
                  <dt>Cantidad de cuotas</dt>
                  <dd>{operacion.cantidadCuotas}</dd>
                </div>
              </dl>

              <ul className="operations__resumen-cuotas" aria-label="Resumen de cuotas">
                <li>
                  <span className="operations__badge operations__badge--cuota-pagada">
                    Pagadas: {cuotasPagadas}
                  </span>
                </li>
                <li>
                  <span className="operations__badge operations__badge--cuota-pendiente">
                    Pendientes: {cuotasPendientes}
                  </span>
                </li>
                <li>
                  <span className="operations__badge operations__badge--cuota-vencida">
                    Vencidas: {cuotasVencidas}
                  </span>
                </li>
              </ul>
            </section>

            <section className="operations__seccion" aria-labelledby="installments-title">
              <h2 id="installments-title">Plan de cuotas</h2>
              <AdminInstallmentsPanel
                operacion={operacion}
                onPaymentMutated={handlePaymentMutated}
                recargando={recargandoDetalle}
              />
            </section>

            {esAlquilerAbierto && (
              <section className="operations__cierre" aria-labelledby="close-rental-title">
                <h2 id="close-rental-title">Cierre de alquiler</h2>
                <p>
                  El cierre manual finaliza el contrato de alquiler y devuelve la propiedad a estado
                  disponible. El servidor valida que se hayan cumplido los 24 meses de contrato y
                  que todas las cuotas cuenten con pago vigente.
                </p>

                {errorCierre && (
                  <p role="alert" className="operations__error">
                    {errorCierre}
                  </p>
                )}

                {!confirmandoCierre ? (
                  <button
                    type="button"
                    className="operations__boton-peligro"
                    onClick={() => {
                      setErrorCierre('');
                      setConfirmandoCierre(true);
                    }}
                  >
                    Cerrar alquiler
                  </button>
                ) : (
                  <div
                    className="operations__confirmacion"
                    role="region"
                    aria-label="Confirmación de cierre de alquiler"
                  >
                    <p>
                      <strong>¿Confirmás el cierre de este alquiler?</strong> El inmueble volverá a
                      estado disponible (sin restaurar destacada) y no se podrán registrar ni anular
                      pagos posteriores sobre esta operación.
                    </p>
                    <div className="operations__confirmacion-acciones">
                      <button
                        type="button"
                        className="operations__boton-peligro"
                        disabled={cerrando}
                        onClick={handleConfirmarCierre}
                      >
                        {cerrando ? 'Cerrando alquiler...' : 'Confirmar cierre'}
                      </button>
                      <button
                        type="button"
                        className="operations__boton-secundario"
                        disabled={cerrando}
                        onClick={() => setConfirmandoCierre(false)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </section>
  );
}
