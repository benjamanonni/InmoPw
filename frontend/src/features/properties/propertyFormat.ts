import { API_BASE_URL } from '../../config/env';
import type { OperationType, PropertyStatus } from './types';

// Ayudas de formato para la tabla y el formulario de propiedades.
// El precio viaja siempre como entero en centavos; acá solo se convierte para mostrar o para leer lo que se escribe.

/** Textos para mostrar los valores que manda la API. */
export const ETIQUETA_ESTADO: Record<PropertyStatus, string> = {
  DISPONIBLE: 'Disponible',
  VENDIDA: 'Vendida',
  ALQUILADA: 'Alquilada',
};

export const ETIQUETA_OPERACION: Record<OperationType, string> = {
  VENTA: 'Venta',
  ALQUILER: 'Alquiler',
};

const formatoPesos = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

/** 42000000 → "420.000"; 150050 → "1.500,50". Los decimales aparecen solo si hay centavos. */
export function centavosATexto(centavos: number): string {
  const pesos = Math.trunc(centavos / 100);
  const resto = centavos % 100;
  const textoPesos = formatoPesos.format(pesos);
  return resto === 0 ? textoPesos : `${textoPesos},${String(resto).padStart(2, '0')}`;
}

/** 42000000 → "$ 420.000" (mismo formato que la tarjeta del catálogo público). */
export function formatearPrecio(centavos: number): string {
  return `$ ${centavosATexto(centavos)}`;
}

// Acepta "420000", "420.000", "420000,5" o "420.000,50": puntos solo como separador de miles y coma para los centavos.
const PRECIO_ESCRITO = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/;

/** Convierte lo que se escribe en pesos a centavos, sin usar decimales. Devuelve null si el texto no es un precio válido. */
export function pesosACentavos(texto: string): number | null {
  const coincidencia = PRECIO_ESCRITO.exec(texto.trim());
  if (coincidencia === null) {
    return null;
  }
  const pesos = coincidencia[1].replaceAll('.', '');
  const centavos = (coincidencia[2] ?? '').padEnd(2, '0');
  const resultado = Number(pesos + centavos);
  return Number.isSafeInteger(resultado) ? resultado : null;
}

/**
 * Las imágenes las sirve el backend (carpeta public/images). Si la API está en otro origen
 * (por ejemplo http://localhost:3000/api), la ruta se completa con ese origen; si es relativa (/api), se usa tal cual.
 */
export function urlDeImagen(ruta: string): string {
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return new URL(ruta, API_BASE_URL).href;
  }
  return ruta;
}
