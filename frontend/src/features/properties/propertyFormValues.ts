import { centavosATexto, pesosACentavos } from './propertyFormat';
import type { OperationType, Property, PropertyCreateInput } from './types';

// Datos del formulario de propiedades. Mientras se escribe todo es texto (así se ve tal cual lo escribió el usuario);
// al enviar se valida el formato y se convierte a lo que pide la API. Las reglas de negocio las decide la API.

export interface ValoresFormulario {
  tipoPropiedadId: string;
  titulo: string;
  descripcion: string;
  localidad: string;
  direccion: string;
  precio: string;
  tipoOperacion: OperationType | '';
  superficieTotal: string;
  superficieCubierta: string;
  dormitorios: string;
  banos: string;
  imagenPrincipal: string;
  imagenSecundaria: string;
  imagenTerciaria: string;
  destacada: boolean;
}

export type CampoFormulario = keyof ValoresFormulario;
export type ErroresFormulario = Partial<Record<CampoFormulario, string>>;

export const VALORES_VACIOS: ValoresFormulario = {
  tipoPropiedadId: '',
  titulo: '',
  descripcion: '',
  localidad: '',
  direccion: '',
  precio: '',
  tipoOperacion: '',
  superficieTotal: '',
  superficieCubierta: '',
  dormitorios: '',
  banos: '',
  imagenPrincipal: '',
  imagenSecundaria: '',
  imagenTerciaria: '',
  destacada: false,
};

/** 85.5 → "85,5" (coma decimal, como se escribe en Argentina). */
function numeroATexto(numero: number | null): string {
  return numero === null ? '' : String(numero).replace('.', ',');
}

/** Para editar: pasa la propiedad que mandó la API a los textos del formulario. */
export function valoresDesdePropiedad(propiedad: Property): ValoresFormulario {
  return {
    tipoPropiedadId: String(propiedad.tipoPropiedad.id),
    titulo: propiedad.titulo,
    descripcion: propiedad.descripcion,
    localidad: propiedad.localidad,
    direccion: propiedad.direccion,
    precio: centavosATexto(propiedad.precio),
    tipoOperacion: propiedad.tipoOperacion,
    superficieTotal: numeroATexto(propiedad.superficieTotal),
    superficieCubierta: numeroATexto(propiedad.superficieCubierta),
    dormitorios: numeroATexto(propiedad.dormitorios),
    banos: numeroATexto(propiedad.banos),
    imagenPrincipal: propiedad.imagenPrincipal,
    imagenSecundaria: propiedad.imagenSecundaria,
    imagenTerciaria: propiedad.imagenTerciaria,
    destacada: propiedad.destacada,
  };
}

export interface CamposSegunTipo {
  superficieCubierta: boolean;
  dormitorios: boolean;
  banos: boolean;
}

const TODOS_LOS_CAMPOS: CamposSegunTipo = { superficieCubierta: true, dormitorios: true, banos: true };

// Modelo de datos (igual que la API): 1 Casa y 2 Departamento usan todo; 3 Oficina no tiene dormitorios; 4 Terreno no usa ninguno.
const CAMPOS_POR_TIPO: Record<number, CamposSegunTipo> = {
  1: TODOS_LOS_CAMPOS,
  2: TODOS_LOS_CAMPOS,
  3: { superficieCubierta: true, dormitorios: false, banos: true },
  4: { superficieCubierta: false, dormitorios: false, banos: false },
};

/** Qué campos se muestran según el tipo elegido. Sin tipo (o uno desconocido) se muestran todos y decide la API. */
export function camposSegunTipo(tipoPropiedadId: string): CamposSegunTipo {
  return CAMPOS_POR_TIPO[Number(tipoPropiedadId)] ?? TODOS_LOS_CAMPOS;
}

const SUPERFICIE = /^\d+(?:[.,]\d{1,2})?$/;
const CANTIDAD = /^\d+$/;

/** "120" o "85,5" → número mayor que 0; si no, null. */
function leerSuperficie(texto: string): number | null {
  const limpio = texto.trim();
  if (!SUPERFICIE.test(limpio)) return null;
  const numero = Number(limpio.replace(',', '.'));
  return numero > 0 ? numero : null;
}

/** "0", "3" → entero; si no, null. */
function leerCantidad(texto: string): number | null {
  const limpio = texto.trim();
  return CANTIDAD.test(limpio) && Number.isSafeInteger(Number(limpio)) ? Number(limpio) : null;
}

const TEXTOS_OBLIGATORIOS = [
  ['titulo', 'el título'],
  ['descripcion', 'la descripción'],
  ['localidad', 'la localidad'],
  ['direccion', 'la dirección'],
] as const;

const IMAGENES = ['imagenPrincipal', 'imagenSecundaria', 'imagenTerciaria'] as const;

/** Valida el formato y, si está todo bien, arma lo que se envía a la API (los campos que no aplican al tipo van en null). */
export function validarFormulario(valores: ValoresFormulario): { input: PropertyCreateInput | null; errores: ErroresFormulario } {
  const errores: ErroresFormulario = {};
  const aplica = camposSegunTipo(valores.tipoPropiedadId);

  const tipoPropiedadId = Number(valores.tipoPropiedadId);
  if (valores.tipoPropiedadId === '' || !Number.isSafeInteger(tipoPropiedadId) || tipoPropiedadId <= 0) {
    errores.tipoPropiedadId = 'Elegí el tipo de propiedad.';
  }

  for (const [campo, nombre] of TEXTOS_OBLIGATORIOS) {
    if (valores[campo].trim() === '') errores[campo] = `Completá ${nombre}.`;
  }

  const precio = pesosACentavos(valores.precio);
  if (precio === null || precio <= 0) {
    errores.precio = 'Escribí el precio en pesos, por ejemplo 420.000 o 1.500,50.';
  }

  const tipoOperacion = valores.tipoOperacion;
  if (tipoOperacion === '') errores.tipoOperacion = 'Elegí si es venta o alquiler.';

  const superficieTotal = leerSuperficie(valores.superficieTotal);
  if (superficieTotal === null) errores.superficieTotal = 'Escribí la superficie en m², por ejemplo 120 o 85,5.';

  const superficieCubierta = aplica.superficieCubierta ? leerSuperficie(valores.superficieCubierta) : null;
  if (aplica.superficieCubierta && superficieCubierta === null) {
    errores.superficieCubierta = 'Escribí la superficie en m², por ejemplo 120 o 85,5.';
  } else if (superficieCubierta !== null && superficieTotal !== null && superficieCubierta > superficieTotal) {
    errores.superficieCubierta = 'La superficie cubierta no puede ser mayor que la total.';
  }

  const dormitorios = aplica.dormitorios ? leerCantidad(valores.dormitorios) : null;
  if (aplica.dormitorios && dormitorios === null) errores.dormitorios = 'Escribí un número entero (0 o más).';

  const banos = aplica.banos ? leerCantidad(valores.banos) : null;
  if (aplica.banos && banos === null) errores.banos = 'Escribí un número entero (0 o más).';

  for (const campo of IMAGENES) {
    const ruta = valores[campo].trim();
    if (ruta === '') errores[campo] = 'Completá la ruta de la imagen.';
    else if (!ruta.startsWith('/images/')) errores[campo] = 'La ruta tiene que empezar con /images/.';
  }

  if (Object.keys(errores).length > 0 || precio === null || tipoOperacion === '' || superficieTotal === null) {
    return { input: null, errores };
  }

  return {
    input: {
      tipoPropiedadId,
      titulo: valores.titulo.trim(),
      descripcion: valores.descripcion.trim(),
      localidad: valores.localidad.trim(),
      direccion: valores.direccion.trim(),
      precio,
      tipoOperacion,
      superficieTotal,
      superficieCubierta,
      dormitorios,
      banos,
      imagenPrincipal: valores.imagenPrincipal.trim(),
      imagenSecundaria: valores.imagenSecundaria.trim(),
      imagenTerciaria: valores.imagenTerciaria.trim(),
      destacada: valores.destacada,
    },
    errores,
  };
}
