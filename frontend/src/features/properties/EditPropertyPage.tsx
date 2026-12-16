import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import PropertyForm from './PropertyForm';
import { errorDelEnvio, mensajeDeError, sePuedeReintentar } from './propertyErrors';
import { ETIQUETA_ESTADO } from './propertyFormat';
import { valoresDesdePropiedad } from './propertyFormValues';
import type { ErroresFormulario } from './propertyFormValues';
import { propertyService } from './propertyService';
import type { Property, PropertyType, PropertyUpdateInput } from './types';
import './PropertiesPage.css';

// Edición de propiedad (US26 MT07): carga la propiedad y los tipos, muestra el formulario con sus datos y hace el PUT.

/** "9" → 9; cualquier otra cosa ("abc", "0", "1.5") → null. */
function leerId(texto: string): number | null {
  const numero = Number(texto);
  return /^[1-9]\d*$/.test(texto) && Number.isSafeInteger(numero) ? numero : null;
}

/** El aviso que manda el alta al navegar ({ aviso: 'Propiedad creada.' }). */
function leerAviso(estado: unknown): string {
  if (typeof estado === 'object' && estado !== null && 'aviso' in estado && typeof estado.aviso === 'string') {
    return estado.aviso;
  }
  return '';
}

// La ruta es la misma para todas las propiedades (/admin/properties/:id): con key={id}, si cambia el id
// React arma la pantalla de cero y no quedan datos de la propiedad anterior.
export default function EditPropertyPage() {
  const { id = '' } = useParams();
  return <EditarPropiedad key={id} textoId={id} />;
}

function EditarPropiedad({ textoId }: { textoId: string }) {
  const id = leerId(textoId);
  const location = useLocation();
  const [propiedad, setPropiedad] = useState<Property | null>(null);
  const [tipos, setTipos] = useState<PropertyType[]>([]);
  const [cargando, setCargando] = useState(id !== null);
  const [errorCarga, setErrorCarga] = useState(id === null ? 'La dirección no corresponde a una propiedad válida.' : '');
  const [puedeReintentar, setPuedeReintentar] = useState(false);
  // Sube con "Volver a intentar": hace correr de nuevo la lectura.
  const [intento, setIntento] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const [erroresApi, setErroresApi] = useState<ErroresFormulario>({});
  const [dandoDeBaja, setDandoDeBaja] = useState(false);
  const [errorBaja, setErrorBaja] = useState('');
  const [aviso, setAviso] = useState(() => leerAviso(location.state));
  // Cambia en cada guardado: el formulario se vuelve a armar con lo que devolvió la API.
  const [version, setVersion] = useState(0);
  const pantallaAbierta = useRef(true);
  const enviandoAhora = useRef(false);
  const avisoRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    pantallaAbierta.current = true;
    return () => {
      pantallaAbierta.current = false;
    };
  }, []);

  // Lectura inicial: la propiedad y los tipos, a la vez. Si se sale antes de que respondan, se cancelan.
  useEffect(() => {
    if (id === null) return;
    const control = new AbortController();

    async function cargar(idValido: number) {
      try {
        const [encontrada, lista] = await Promise.all([
          propertyService.getById(idValido, control.signal),
          propertyService.getTypes(control.signal),
        ]);
        if (control.signal.aborted) return;
        setPropiedad(encontrada);
        setTipos(lista);
      } catch (e) {
        if (control.signal.aborted) return;
        setErrorCarga(mensajeDeError(e, 'No se pudo cargar la propiedad.'));
        setPuedeReintentar(sePuedeReintentar(e));
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }

    cargar(id);
    return () => control.abort();
  }, [id, intento]);

  function volverAIntentar() {
    setErrorCarga('');
    setPuedeReintentar(false);
    setCargando(true);
    setIntento((anterior) => anterior + 1);
  }

  // Cada aviso nuevo ("Propiedad creada.", "Cambios guardados.", "Propiedad dada de baja.") recibe el foco: se ve arriba y el lector de pantalla lo lee.
  useEffect(() => {
    if (aviso !== '') avisoRef.current?.focus();
  }, [aviso, version]);

  // Al cambiar un dato: se va "Cambios guardados." y, si la API había marcado un campo, la marca y "Revisá el dato marcado.".
  function alCambiarAlgo() {
    setAviso('');
    if (Object.keys(erroresApi).length === 0) return;
    setErroresApi({});
    setErrorApi('');
  }

  async function guardar(input: PropertyUpdateInput) {
    if (propiedad === null || enviandoAhora.current) return;
    enviandoAhora.current = true;
    setEnviando(true);
    setErrorApi('');
    setErroresApi({});
    setAviso('');
    try {
      const actualizada = await propertyService.update(propiedad.id, input);
      if (!pantallaAbierta.current) return;
      setPropiedad(actualizada);
      setVersion((anterior) => anterior + 1);
      setAviso('Cambios guardados.');
    } catch (e) {
      if (!pantallaAbierta.current) return;
      const { general, campos } = errorDelEnvio(e, 'No se pudieron guardar los cambios. Intentá de nuevo.');
      setErrorApi(general);
      setErroresApi(campos);
    } finally {
      enviandoAhora.current = false;
      if (pantallaAbierta.current) setEnviando(false);
    }
  }

  // Baja lógica (MT08): pide confirmación y llama al DELETE. Usa el mismo freno que guardar: nunca van dos pedidos a la vez.
  async function darDeBaja() {
    if (propiedad === null || enviandoAhora.current) return;
    const confirmada = window.confirm(
      `¿Dar de baja "${propiedad.titulo}"? Dejará de verse en el sitio público y no se puede volver a activar desde el panel.`,
    );
    if (!confirmada) return;

    enviandoAhora.current = true;
    setDandoDeBaja(true);
    setErrorBaja('');
    setAviso('');
    try {
      await propertyService.deactivate(propiedad.id);
    } catch (e) {
      enviandoAhora.current = false;
      if (!pantallaAbierta.current) return;
      setErrorBaja(mensajeDeError(e, 'No se pudo dar de baja la propiedad. Intentá de nuevo.'));
      setDandoDeBaja(false);
      return;
    }

    // La baja salió bien (204, sin cuerpo): se vuelve a pedir la propiedad para mostrar lo que quedó guardado (Contratos S3).
    try {
      const actualizada = await propertyService.getById(propiedad.id);
      if (!pantallaAbierta.current) return;
      setPropiedad(actualizada);
      setVersion((anterior) => anterior + 1);
    } catch {
      if (!pantallaAbierta.current) return;
      // Se guardó, pero no se pudo traer: se avisa y se ofrece volver a consultar (no se muestran datos viejos).
      setPropiedad(null);
      setErrorCarga('No se pudo actualizar la pantalla.');
      setPuedeReintentar(true);
    } finally {
      enviandoAhora.current = false;
      if (pantallaAbierta.current) {
        setDandoDeBaja(false);
        setAviso('Propiedad dada de baja.');
      }
    }
  }

  return (
    <section className="properties">
      <div className="properties__encabezado">
        <h1>Editar propiedad</h1>
        <Link className="properties__volver" to="/admin/properties">
          Volver al listado
        </Link>
      </div>

      {aviso && (
        <p ref={avisoRef} tabIndex={-1} role="status" className="properties__aviso">
          {aviso}
        </p>
      )}

      {cargando && <p role="status">Cargando la propiedad...</p>}

      {errorCarga && (
        <div className="properties__error-carga">
          <p role="alert" className="properties__error">
            {errorCarga}
          </p>
          {puedeReintentar && (
            <button type="button" className="properties__boton-secundario" onClick={volverAIntentar}>
              Volver a intentar
            </button>
          )}
        </div>
      )}

      {propiedad && (
        <div className="properties__resumen">
          <p className="properties__resumen-titulo">{propiedad.titulo}</p>
          <span className={`property-table__estado property-table__estado--${propiedad.estado.toLowerCase()}`}>
            {ETIQUETA_ESTADO[propiedad.estado]}
          </span>
          {!propiedad.activo && <span className="property-table__estado property-table__estado--baja">Dada de baja</span>}
        </div>
      )}

      {propiedad && !propiedad.activo && (
        <p className="properties__nota">Esta propiedad está dada de baja: no se puede editar. Sus datos se muestran solo para consulta.</p>
      )}

      {propiedad && (
        <PropertyForm
          key={version}
          soloLectura={!propiedad.activo}
          tipos={tipos}
          valoresIniciales={valoresDesdePropiedad(propiedad)}
          bloquearComerciales={propiedad.estado !== 'DISPONIBLE'}
          textoBoton="Guardar cambios"
          enviando={enviando || dandoDeBaja}
          errorApi={errorApi}
          erroresApi={erroresApi}
          onEnviar={guardar}
          onCambio={alCambiarAlgo}
        />
      )}

      {propiedad && propiedad.activo && (
        <section className="properties__baja" aria-labelledby="titulo-baja">
          <h2 id="titulo-baja">Dar de baja</h2>
          <p>
            La propiedad deja de verse en el sitio público, pero se conserva en el panel y en el historial de operaciones. No se puede
            dar de baja si tiene una operación abierta.
          </p>
          {errorBaja && (
            <p role="alert" className="properties__error">
              {errorBaja}
            </p>
          )}
          <button
            type="button"
            className="properties__boton-peligro"
            onClick={darDeBaja}
            disabled={enviando || dandoDeBaja}
          >
            {dandoDeBaja ? 'Dando de baja...' : 'Dar de baja'}
          </button>
        </section>
      )}
    </section>
  );
}
