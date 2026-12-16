import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropertyForm from './PropertyForm';
import { errorDelEnvio, mensajeDeError } from './propertyErrors';
import type { ErroresFormulario } from './propertyFormValues';
import { propertyService } from './propertyService';
import type { PropertyCreateInput, PropertyType } from './types';
import './PropertiesPage.css';

// Alta de propiedad (US26 MT06): carga los tipos, muestra el formulario y hace el POST.
export default function NewPropertyPage() {
  const [tipos, setTipos] = useState<PropertyType[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const [erroresApi, setErroresApi] = useState<ErroresFormulario>({});
  // false cuando el usuario ya salió de la pantalla: entonces la respuesta del POST se ignora.
  const pantallaAbierta = useRef(true);
  // true desde que sale el POST: frena un segundo envío en el acto (el estado `enviando` recién se ve en el próximo dibujo).
  const enviandoAhora = useRef(false);
  const navigate = useNavigate();

  // Lectura inicial: los tipos para el selector. Si se sale antes de que responda, se cancela.
  useEffect(() => {
    pantallaAbierta.current = true;
    const control = new AbortController();

    async function cargarTipos() {
      try {
        const lista = await propertyService.getTypes(control.signal);
        if (!control.signal.aborted) setTipos(lista);
      } catch (e) {
        if (control.signal.aborted) return;
        setErrorCarga(mensajeDeError(e, 'No se pudieron cargar los tipos de propiedad.'));
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }

    cargarTipos();
    return () => {
      pantallaAbierta.current = false;
      control.abort();
    };
  }, []);

  // Al cambiar un dato, el error que la API marcó en un campo ya no corresponde: se van la marca y "Revisá el dato marcado.".
  function limpiarErroresApi() {
    if (Object.keys(erroresApi).length === 0) return;
    setErroresApi({});
    setErrorApi('');
  }

  async function crear(input: PropertyCreateInput) {
    if (enviandoAhora.current) return;
    enviandoAhora.current = true;
    setEnviando(true);
    setErrorApi('');
    setErroresApi({});
    try {
      const creada = await propertyService.create(input);
      if (pantallaAbierta.current) {
        navigate(`/admin/properties/${creada.id}`, { state: { aviso: 'Propiedad creada.' } });
      }
    } catch (e) {
      enviandoAhora.current = false;
      if (!pantallaAbierta.current) return;
      const { general, campos } = errorDelEnvio(e, 'No se pudo crear la propiedad. Intentá de nuevo.');
      setErrorApi(general);
      setErroresApi(campos);
      setEnviando(false);
    }
  }

  return (
    <section className="properties">
      <div className="properties__encabezado">
        <h1>Nueva propiedad</h1>
      </div>

      {cargando && <p role="status">Cargando el formulario...</p>}

      {errorCarga && (
        <>
          <p role="alert" className="properties__error">
            {errorCarga}
          </p>
          <Link to="/admin/properties">Volver al listado</Link>
        </>
      )}

      {!cargando && !errorCarga && (
        <PropertyForm
          tipos={tipos}
          textoBoton="Crear propiedad"
          enviando={enviando}
          errorApi={errorApi}
          erroresApi={erroresApi}
          onEnviar={crear}
          onCambio={limpiarErroresApi}
        />
      )}
    </section>
  );
}
