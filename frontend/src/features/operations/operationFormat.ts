import { ApiError, NetworkError } from '../../services/httpErrors';
import type { InstallmentStatus, OperationType } from './types';

export const ETIQUETA_TIPO_OPERACION: Record<OperationType, string> = {
  VENTA: 'Venta',
  ALQUILER: 'Alquiler',
};

export const ETIQUETA_ESTADO_CUOTA: Record<InstallmentStatus, string> = {
  PAGADA: 'Pagada',
  PENDIENTE: 'Pendiente',
  VENCIDA: 'Vencida',
};

const FORMATO_PESOS = new Intl.NumberFormat('es-AR', {
  maximumFractionDigits: 0,
});

const REGEX_FECHA_COMERCIAL = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Convierte centavos enteros a pesos ARS (es-AR) sin aritmética de punto flotante. */
export function formatearImporte(centavos: number): string {
  const negativo = centavos < 0;
  const abs = Math.abs(Math.trunc(centavos));
  const pesos = Math.trunc(abs / 100);
  const resto = abs % 100;
  const signo = negativo ? '-' : '';
  const pesosFormateados = FORMATO_PESOS.format(pesos);

  if (resto === 0) {
    return `${signo}$ ${pesosFormateados}`;
  }

  return `${signo}$ ${pesosFormateados},${String(resto).padStart(2, '0')}`;
}

/** Convierte una fecha comercial YYYY-MM-DD a DD/MM/YYYY sin pasar por Date/UTC. */
export function formatearFechaComercial(fecha: string): string {
  const match = REGEX_FECHA_COMERCIAL.exec(fecha);
  if (!match) {
    return fecha;
  }
  const [, anio, mes, dia] = match;
  return `${dia}/${mes}/${anio}`;
}

/** Texto seguro de error para mostrar al usuario ante ApiError o NetworkError. */
export function mensajeDeError(error: unknown, porDefecto: string): string {
  return error instanceof ApiError || error instanceof NetworkError ? error.message : porDefecto;
}
