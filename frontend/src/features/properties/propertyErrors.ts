import { ApiError, NetworkError } from '../../services/httpErrors';
import type { CampoFormulario, ErroresFormulario } from './propertyFormValues';

// Textos de error del módulo de propiedades (US26 MT09), en un solo lugar.

/** ApiError y NetworkError ya traen un mensaje en español para el usuario; cualquier otro error usa el texto por defecto. */
export function mensajeDeError(error: unknown, porDefecto: string): string {
  return error instanceof ApiError || error instanceof NetworkError ? error.message : porDefecto;
}

/** Si tiene sentido ofrecer "Volver a intentar": no cuando la propiedad no existe (404) o el pedido está mal (400). */
export function sePuedeReintentar(error: unknown): boolean {
  return !(error instanceof ApiError && (error.status === 404 || error.status === 400));
}

// Nombre técnico de cada campo (el que usa la API en sus mensajes) → cómo se lo nombra en pantalla.
const NOMBRE_DEL_CAMPO: Record<CampoFormulario, string> = {
  tipoPropiedadId: 'tipo de propiedad',
  tipoOperacion: 'tipo de operación',
  titulo: 'título',
  descripcion: 'descripción',
  localidad: 'localidad',
  direccion: 'dirección',
  precio: 'precio',
  superficieTotal: 'superficie total',
  superficieCubierta: 'superficie cubierta',
  dormitorios: 'dormitorios',
  banos: 'baños',
  imagenPrincipal: 'imagen principal',
  imagenSecundaria: 'imagen secundaria',
  imagenTerciaria: 'imagen terciaria',
  destacada: 'destacada',
};

const CAMPOS = Object.keys(NOMBRE_DEL_CAMPO) as CampoFormulario[];

/** Busca la palabra completa (así "banos" no coincide dentro de otra palabra). */
function patronDe(campo: CampoFormulario): RegExp {
  return new RegExp(`\\b${campo}\\b`, 'g');
}

/** El campo que la API nombra primero en el mensaje, o null si no nombra ninguno. */
export function campoMencionado(mensaje: string): CampoFormulario | null {
  let encontrado: CampoFormulario | null = null;
  let posicion = Infinity;
  for (const campo of CAMPOS) {
    const indice = mensaje.search(patronDe(campo));
    if (indice !== -1 && indice < posicion) {
      encontrado = campo;
      posicion = indice;
    }
  }
  return encontrado;
}

/** "El campo imagenTerciaria debe ser..." → "El campo imagen terciaria debe ser..." */
export function traducirNombres(mensaje: string): string {
  return CAMPOS.reduce((texto, campo) => texto.replace(patronDe(campo), NOMBRE_DEL_CAMPO[campo]), mensaje);
}

export interface ErrorDelEnvio {
  /** Mensaje general, arriba del botón. */
  general: string;
  /** Errores para mostrar debajo de cada campo. */
  campos: ErroresFormulario;
}

/**
 * Error al crear o editar. Un 400 de validación nombra el campo con su nombre técnico: se muestra debajo de ese campo,
 * con el nombre en español. Solo se hace con los 400: los 409 son reglas de negocio y se muestran completos, arriba del botón.
 */
export function errorDelEnvio(error: unknown, porDefecto: string): ErrorDelEnvio {
  if (error instanceof ApiError && error.status === 400) {
    const campo = campoMencionado(error.message);
    if (campo !== null) {
      return { general: 'Revisá el dato marcado.', campos: { [campo]: traducirNombres(error.message) } };
    }
  }
  return { general: mensajeDeError(error, porDefecto), campos: {} };
}
