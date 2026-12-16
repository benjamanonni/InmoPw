import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { UserSummary } from '../clients/types';
import type { Property } from '../properties/types';
import { ETIQUETA_TIPO_OPERACION, formatearImporte } from './operationFormat';
import type { OperationCreateInput } from './types';

interface OperationFormProps {
  propiedades: readonly Property[];
  clientes: readonly UserSummary[];
  submitting: boolean;
  submitError: string;
  onSubmit: (input: OperationCreateInput) => Promise<void> | void;
}

function parsearIdPositivo(valor: string): number | null {
  if (!/^[0-9]+$/.test(valor)) {
    return null;
  }
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

export default function OperationForm({
  propiedades,
  clientes,
  submitting,
  submitError,
  onSubmit,
}: OperationFormProps) {
  const [propiedadId, setPropiedadId] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [errorValidacion, setErrorValidacion] = useState('');

  const propiedadSeleccionadaId = parsearIdPositivo(propiedadId);
  const propiedadSeleccionada =
    propiedadSeleccionadaId === null
      ? undefined
      : propiedades.find((propiedad) => propiedad.id === propiedadSeleccionadaId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    const idPropiedad = parsearIdPositivo(propiedadId);
    const idCliente = parsearIdPositivo(clienteId);

    if (idPropiedad === null) {
      setErrorValidacion('Seleccioná una propiedad disponible.');
      return;
    }

    if (idCliente === null) {
      setErrorValidacion('Seleccioná un cliente.');
      return;
    }

    setErrorValidacion('');
    void onSubmit({
      propiedadId: idPropiedad,
      clienteId: idCliente,
    });
  }

  const errorVisible = errorValidacion || submitError;

  return (
    <form className="operation-form" onSubmit={handleSubmit} noValidate>
      <fieldset className="operation-form__grupo" disabled={submitting}>
        <legend>Datos de la operación</legend>

        <div className="operation-form__campo">
          <label htmlFor="operation-property">Propiedad disponible</label>
          <select
            id="operation-property"
            name="propiedadId"
            value={propiedadId}
            onChange={(event) => {
              setPropiedadId(event.target.value);
              if (errorValidacion) setErrorValidacion('');
            }}
            aria-invalid={Boolean(errorValidacion && parsearIdPositivo(propiedadId) === null)}
            required
          >
            <option value="">Seleccioná una propiedad</option>
            {propiedades.map((propiedad) => (
              <option key={propiedad.id} value={String(propiedad.id)}>
                {propiedad.titulo} — {ETIQUETA_TIPO_OPERACION[propiedad.tipoOperacion]} —{' '}
                {formatearImporte(propiedad.precio)} ({propiedad.localidad})
              </option>
            ))}
          </select>
        </div>

        {propiedadSeleccionada && (
          <div className="operation-form__preview" aria-live="polite">
            <p className="operation-form__preview-titulo">Condiciones de la propiedad elegida</p>
            <dl className="operation-form__preview-lista">
              <div className="operation-form__preview-fila">
                <dt>Modalidad</dt>
                <dd>{ETIQUETA_TIPO_OPERACION[propiedadSeleccionada.tipoOperacion]}</dd>
              </div>
              <div className="operation-form__preview-fila">
                <dt>Precio publicado actual</dt>
                <dd>{formatearImporte(propiedadSeleccionada.precio)}</dd>
              </div>
              <div className="operation-form__preview-fila">
                <dt>Ubicación</dt>
                <dd>
                  {propiedadSeleccionada.direccion}, {propiedadSeleccionada.localidad}
                </dd>
              </div>
            </dl>
            <p className="operation-form__ayuda">
              Al registrar la operación, el servidor definirá el importe acordado, cambiará el
              estado de la propiedad y generará automáticamente las{' '}
              {propiedadSeleccionada.tipoOperacion === 'VENTA' ? '12 cuotas de venta' : '24 cuotas de alquiler'}.
            </p>
          </div>
        )}

        <div className="operation-form__campo">
          <label htmlFor="operation-client">Cliente</label>
          <select
            id="operation-client"
            name="clienteId"
            value={clienteId}
            onChange={(event) => {
              setClienteId(event.target.value);
              if (errorValidacion) setErrorValidacion('');
            }}
            aria-invalid={Boolean(errorValidacion && parsearIdPositivo(clienteId) === null)}
            required
          >
            <option value="">Seleccioná un cliente</option>
            {clientes.map((cliente) => (
              <option key={cliente.id} value={String(cliente.id)}>
                {cliente.apellido}, {cliente.nombre} ({cliente.email})
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      {errorVisible && (
        <p role="alert" className="operation-form__error">
          {errorVisible}
        </p>
      )}

      <div className="operation-form__acciones">
        <button type="submit" className="operations__boton" disabled={submitting}>
          {submitting ? 'Registrando operación...' : 'Registrar operación'}
        </button>
        <Link to="/admin/operations">Cancelar</Link>
      </div>
    </form>
  );
}
