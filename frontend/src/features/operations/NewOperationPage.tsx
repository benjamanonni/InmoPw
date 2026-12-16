import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAbortError } from '../../services/httpErrors';
import { clientService } from '../clients/clientService';
import type { UserSummary } from '../clients/types';
import { propertyService } from '../properties/propertyService';
import type { Property } from '../properties/types';
import OperationForm from './OperationForm';
import { mensajeDeError } from './operationFormat';
import { operationService } from './operationService';
import type { OperationCreateInput } from './types';
import './OperationsPage.css';

export default function NewOperationPage() {
  const navigate = useNavigate();
  const [propiedades, setPropiedades] = useState<Property[]>([]);
  const [clientes, setClientes] = useState<UserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [intento, setIntento] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const enviandoRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarDatosIniciales() {
      setLoading(true);
      setLoadError('');
      try {
        const [listaPropiedades, listaClientes] = await Promise.all([
          propertyService.getAll(controller.signal),
          clientService.listClients(controller.signal),
        ]);
        if (!controller.signal.aborted) {
          setPropiedades(listaPropiedades);
          setClientes(listaClientes);
        }
      } catch (err) {
        if (!isAbortError(err) && !controller.signal.aborted) {
          setLoadError(
            mensajeDeError(
              err,
              'No se pudieron cargar las propiedades y los clientes para crear la operación.'
            )
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    cargarDatosIniciales();
    return () => controller.abort();
  }, [intento]);

  const propiedadesDisponibles = propiedades.filter(
    (propiedad) => propiedad.activo && propiedad.estado === 'DISPONIBLE'
  );

  async function handleCreate(input: OperationCreateInput) {
    if (enviandoRef.current) {
      return;
    }

    enviandoRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      const creada = await operationService.create({
        propiedadId: input.propiedadId,
        clienteId: input.clienteId,
      });
      navigate(`/admin/operations/${creada.id}`, {
        replace: true,
        state: { aviso: 'Operación comercial registrada correctamente.' },
      });
    } catch (err) {
      setSubmitError(mensajeDeError(err, 'No se pudo registrar la operación comercial.'));
    } finally {
      enviandoRef.current = false;
      setSubmitting(false);
    }
  }

  const faltanRequisitos =
    propiedadesDisponibles.length === 0 || clientes.length === 0;

  return (
    <section className="operations">
      <Link to="/admin/operations" className="operations__volver">
        Volver al listado
      </Link>
      <h1>Nueva operación comercial</h1>

      <div aria-busy={loading}>
        {loading && <p role="status">Cargando propiedades disponibles y clientes...</p>}

        {!loading && loadError && (
          <div className="operations__error-carga">
            <p role="alert" className="operations__error">
              {loadError}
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

        {!loading && !loadError && faltanRequisitos && (
          <div className="operations__nota">
            <p>
              Para registrar una operación comercial necesitás al menos una propiedad activa y
              disponible y un cliente registrado.
            </p>
            <ul className="operations__requisitos">
              {propiedadesDisponibles.length === 0 && (
                <li>
                  No hay propiedades activas en estado disponible.{' '}
                  <Link to="/admin/properties/new">Cargar propiedad</Link>
                </li>
              )}
              {clientes.length === 0 && (
                <li>
                  No hay clientes registrados.{' '}
                  <Link to="/admin/clients/new">Registrar cliente</Link>
                </li>
              )}
            </ul>
          </div>
        )}

        {!loading && !loadError && !faltanRequisitos && (
          <OperationForm
            propiedades={propiedadesDisponibles}
            clientes={clientes}
            submitting={submitting}
            submitError={submitError}
            onSubmit={handleCreate}
          />
        )}
      </div>
    </section>
  );
}
