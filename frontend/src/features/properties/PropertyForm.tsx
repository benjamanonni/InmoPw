import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ETIQUETA_OPERACION, urlDeImagen } from './propertyFormat';
import { VALORES_VACIOS, camposSegunTipo, validarFormulario } from './propertyFormValues';
import type { CampoFormulario, ErroresFormulario, ValoresFormulario } from './propertyFormValues';
import type { OperationType, PropertyCreateInput, PropertyType } from './types';
import './PropertiesPage.css';

// Formulario compartido por el alta (US26 MT06) y la edición (MT07). No llama a la API: valida el formato,
// arma el PropertyCreateInput y se lo pasa a la página con onEnviar. La página muestra lo que responde la API (errorApi).

interface PropertyFormProps {
  tipos: PropertyType[];
  valoresIniciales?: ValoresFormulario;
  /** Edición de una propiedad vendida, alquilada o con operación abierta: la API no deja cambiar precio, operación ni destacada. */
  bloquearComerciales?: boolean;
  /** Propiedad dada de baja: se muestran sus datos para consultar, todo deshabilitado y sin botón de guardar. */
  soloLectura?: boolean;
  textoBoton: string;
  enviando: boolean;
  errorApi: string;
  /** Errores de la API (400) ubicados en su campo; la página los arma con errorDelEnvio. */
  erroresApi?: ErroresFormulario;
  onEnviar: (input: PropertyCreateInput) => void;
  /** Opcional: avisa a la página que el usuario cambió algo (la edición lo usa para quitar "Cambios guardados."). */
  onCambio?: () => void;
}

type CampoDeTexto = Exclude<CampoFormulario, 'tipoOperacion' | 'destacada'>;

// Orden en que se ven los campos: se usa para llevar el foco al primer error.
const ORDEN_CAMPOS: CampoFormulario[] = [
  'tipoPropiedadId', 'tipoOperacion', 'titulo', 'descripcion',
  'precio', 'localidad', 'direccion',
  'superficieTotal', 'superficieCubierta', 'dormitorios', 'banos',
  'imagenPrincipal', 'imagenSecundaria', 'imagenTerciaria',
];

const OPERACIONES: OperationType[] = ['VENTA', 'ALQUILER'];

const IMAGENES = [
  ['imagenPrincipal', 'Imagen principal'],
  ['imagenSecundaria', 'Imagen secundaria'],
  ['imagenTerciaria', 'Imagen terciaria'],
] as const;

function idDe(campo: CampoFormulario): string {
  return `propiedad-${campo}`;
}

/** Lleva el cursor al primer campo con error (en el orden en que se ven). */
function enfocarPrimerError(errores: ErroresFormulario) {
  const primero = ORDEN_CAMPOS.find((campo) => errores[campo] !== undefined);
  if (primero !== undefined) document.getElementById(idDe(primero))?.focus();
}

// Valor por defecto fuera del componente: un {} nuevo en cada dibujo haría correr el efecto de foco cada vez.
const SIN_ERRORES: ErroresFormulario = {};

// Solo se pide la vista previa cuando la ruta parece completa (evita un pedido por cada letra).
const RUTA_DE_IMAGEN = /^\/images\/.+\.(?:jpe?g|png|webp)$/i;

function VistaPrevia({ ruta, etiqueta }: { ruta: string; etiqueta: string }) {
  const [noEncontrada, setNoEncontrada] = useState(false);

  if (!RUTA_DE_IMAGEN.test(ruta)) return null;
  if (noEncontrada) {
    return <p className="property-form__aviso">No se encontró una imagen en esa ruta.</p>;
  }
  return (
    <img
      className="property-form__vista-previa"
      src={urlDeImagen(ruta)}
      alt={`Vista previa: ${etiqueta.toLowerCase()}`}
      onError={() => setNoEncontrada(true)}
    />
  );
}

export default function PropertyForm({
  tipos,
  valoresIniciales = VALORES_VACIOS,
  bloquearComerciales = false,
  soloLectura = false,
  textoBoton,
  enviando,
  errorApi,
  erroresApi = SIN_ERRORES,
  onEnviar,
  onCambio,
}: PropertyFormProps) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const aplica = camposSegunTipo(valores.tipoPropiedadId);

  // Cuando la API marca un campo, el cursor va a ese campo (igual que con los errores propios).
  useEffect(() => {
    enfocarPrimerError(erroresApi);
  }, [erroresApi]);

  // El error que se ve en cada campo: primero el del formulario; si no hay, el de la API.
  function errorDe(campo: CampoFormulario): string | undefined {
    return errores[campo] ?? erroresApi[campo];
  }

  function cambiar<C extends CampoFormulario>(campo: C, valor: ValoresFormulario[C]) {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }));
    onCambio?.();
    // Al corregir un campo se borra su error (los demás quedan hasta el próximo envío).
    setErrores((anteriores) => {
      const copia = { ...anteriores };
      delete copia[campo];
      return copia;
    });
  }

  function alEscribir(campo: CampoDeTexto) {
    return (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      cambiar(campo, evento.target.value);
    };
  }

  // Atributos para que el lector de pantalla anuncie el error junto con el campo.
  function atributosDeError(campo: CampoFormulario) {
    const hayError = errorDe(campo) !== undefined;
    return {
      'aria-invalid': hayError,
      'aria-describedby': hayError ? `${idDe(campo)}-error` : undefined,
    };
  }

  function mensajeDeError(campo: CampoFormulario) {
    const mensaje = errorDe(campo);
    if (mensaje === undefined) return null;
    return (
      <p id={`${idDe(campo)}-error`} className="property-form__error">
        {mensaje}
      </p>
    );
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando || soloLectura) return;

    const { input, errores: encontrados } = validarFormulario(valores);
    setErrores(encontrados);

    if (input === null) {
      enfocarPrimerError(encontrados);
      return;
    }
    onEnviar(input);
  }

  const hayErrores = Object.keys(errores).length > 0;

  return (
    <form className="property-form" onSubmit={enviar} noValidate aria-busy={enviando}>
      <fieldset className="property-form__grupo" disabled={enviando || soloLectura}>
        <legend>Datos principales</legend>

        <div className="property-form__campo">
          <label htmlFor={idDe('tipoPropiedadId')}>Tipo de propiedad</label>
          <select
            id={idDe('tipoPropiedadId')}
            value={valores.tipoPropiedadId}
            onChange={alEscribir('tipoPropiedadId')}
            required
            {...atributosDeError('tipoPropiedadId')}
          >
            <option value="">Elegí un tipo</option>
            {tipos.map((tipo) => (
              <option key={tipo.id} value={String(tipo.id)}>
                {tipo.nombre}
              </option>
            ))}
          </select>
          {mensajeDeError('tipoPropiedadId')}
        </div>

        <div className="property-form__campo">
          <label htmlFor={idDe('tipoOperacion')}>Operación</label>
          <select
            id={idDe('tipoOperacion')}
            value={valores.tipoOperacion}
            onChange={(evento) => cambiar('tipoOperacion', OPERACIONES.find((op) => op === evento.target.value) ?? '')}
            disabled={bloquearComerciales}
            required
            {...atributosDeError('tipoOperacion')}
          >
            <option value="">Elegí venta o alquiler</option>
            {OPERACIONES.map((operacion) => (
              <option key={operacion} value={operacion}>
                {ETIQUETA_OPERACION[operacion]}
              </option>
            ))}
          </select>
          {mensajeDeError('tipoOperacion')}
        </div>

        <div className="property-form__campo property-form__campo--ancho">
          <label htmlFor={idDe('titulo')}>Título</label>
          <input
            id={idDe('titulo')}
            value={valores.titulo}
            onChange={alEscribir('titulo')}
            required
            {...atributosDeError('titulo')}
          />
          {mensajeDeError('titulo')}
        </div>

        <div className="property-form__campo property-form__campo--ancho">
          <label htmlFor={idDe('descripcion')}>Descripción</label>
          <textarea
            id={idDe('descripcion')}
            value={valores.descripcion}
            onChange={alEscribir('descripcion')}
            rows={4}
            required
            {...atributosDeError('descripcion')}
          />
          {mensajeDeError('descripcion')}
        </div>
      </fieldset>

      <fieldset className="property-form__grupo" disabled={enviando || soloLectura}>
        <legend>Precio y ubicación</legend>

        <div className="property-form__campo property-form__campo--ancho">
          <label htmlFor={idDe('precio')}>Precio en pesos</label>
          <input
            id={idDe('precio')}
            value={valores.precio}
            onChange={alEscribir('precio')}
            inputMode="decimal"
            placeholder="Ej.: 420.000 o 1.500,50"
            disabled={bloquearComerciales}
            required
            {...atributosDeError('precio')}
          />
          {mensajeDeError('precio')}
        </div>

        <div className="property-form__campo">
          <label htmlFor={idDe('localidad')}>Localidad</label>
          <input
            id={idDe('localidad')}
            value={valores.localidad}
            onChange={alEscribir('localidad')}
            required
            {...atributosDeError('localidad')}
          />
          {mensajeDeError('localidad')}
        </div>

        <div className="property-form__campo">
          <label htmlFor={idDe('direccion')}>Dirección</label>
          <input
            id={idDe('direccion')}
            value={valores.direccion}
            onChange={alEscribir('direccion')}
            required
            {...atributosDeError('direccion')}
          />
          {mensajeDeError('direccion')}
        </div>
      </fieldset>

      <fieldset className="property-form__grupo" disabled={enviando || soloLectura}>
        <legend>Características</legend>

        <div className="property-form__campo">
          <label htmlFor={idDe('superficieTotal')}>Superficie total (m²)</label>
          <input
            id={idDe('superficieTotal')}
            value={valores.superficieTotal}
            onChange={alEscribir('superficieTotal')}
            inputMode="decimal"
            required
            {...atributosDeError('superficieTotal')}
          />
          {mensajeDeError('superficieTotal')}
        </div>

        {aplica.superficieCubierta && (
          <div className="property-form__campo">
            <label htmlFor={idDe('superficieCubierta')}>Superficie cubierta (m²)</label>
            <input
              id={idDe('superficieCubierta')}
              value={valores.superficieCubierta}
              onChange={alEscribir('superficieCubierta')}
              inputMode="decimal"
              required
              {...atributosDeError('superficieCubierta')}
            />
            {mensajeDeError('superficieCubierta')}
          </div>
        )}

        {aplica.dormitorios && (
          <div className="property-form__campo">
            <label htmlFor={idDe('dormitorios')}>Dormitorios</label>
            <input
              id={idDe('dormitorios')}
              value={valores.dormitorios}
              onChange={alEscribir('dormitorios')}
              inputMode="numeric"
              required
              {...atributosDeError('dormitorios')}
            />
            {mensajeDeError('dormitorios')}
          </div>
        )}

        {aplica.banos && (
          <div className="property-form__campo">
            <label htmlFor={idDe('banos')}>Baños</label>
            <input
              id={idDe('banos')}
              value={valores.banos}
              onChange={alEscribir('banos')}
              inputMode="numeric"
              required
              {...atributosDeError('banos')}
            />
            {mensajeDeError('banos')}
          </div>
        )}
      </fieldset>

      <fieldset className="property-form__grupo" disabled={enviando || soloLectura}>
        <legend>Imágenes</legend>
        <p className="property-form__ayuda property-form__campo--ancho">
          Las tres son obligatorias. Escribí la ruta de una imagen que ya esté en el servidor, por ejemplo /images/casa_el_morro/02_comedor.jpg.
        </p>

        {IMAGENES.map(([campo, etiqueta]) => (
          <div key={campo} className="property-form__campo property-form__campo--ancho">
            <label htmlFor={idDe(campo)}>{etiqueta}</label>
            <input
              id={idDe(campo)}
              value={valores[campo]}
              onChange={alEscribir(campo)}
              placeholder="/images/..."
              required
              {...atributosDeError(campo)}
            />
            {mensajeDeError(campo)}
            <VistaPrevia key={valores[campo].trim()} ruta={valores[campo].trim()} etiqueta={etiqueta} />
          </div>
        ))}
      </fieldset>

      <fieldset className="property-form__grupo" disabled={enviando || soloLectura}>
        <legend>Publicación</legend>
        <div className="property-form__casilla property-form__campo--ancho">
          <input
            id={idDe('destacada')}
            type="checkbox"
            checked={valores.destacada}
            onChange={(evento) => cambiar('destacada', evento.target.checked)}
            disabled={bloquearComerciales}
            aria-describedby={`${idDe('destacada')}-ayuda`}
          />
          <label htmlFor={idDe('destacada')}>Mostrar como destacada en la página de inicio</label>
        </div>
        <p id={`${idDe('destacada')}-ayuda`} className="property-form__ayuda property-form__campo--ancho">
          Puede haber hasta 3 propiedades destacadas a la vez.
        </p>
        {mensajeDeError('destacada')}
      </fieldset>

      {bloquearComerciales && !soloLectura && (
        <p className="property-form__ayuda">
          Esta propiedad no está disponible o tiene una operación abierta: el precio, la operación y la opción de destacada no se pueden cambiar.
        </p>
      )}

      {hayErrores && (
        <p role="alert" className="property-form__error">
          Revisá los campos marcados antes de guardar.
        </p>
      )}
      {errorApi !== '' && (
        <p role="alert" className="property-form__error">
          {errorApi}
        </p>
      )}

      {!soloLectura && (
        <div className="property-form__acciones">
          <button className="properties__boton" type="submit" disabled={enviando}>
            {enviando ? 'Guardando...' : textoBoton}
          </button>
          {!enviando && <Link to="/admin/properties">Cancelar</Link>}
        </div>
      )}
    </form>
  );
}
