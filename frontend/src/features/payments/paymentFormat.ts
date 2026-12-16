export {
  formatearFechaComercial,
  formatearImporte,
  mensajeDeError,
} from '../operations/operationFormat';

const TIMEZONE_COMERCIAL = 'America/Argentina/San_Luis';

const FORMATO_AUDITORIA = new Intl.DateTimeFormat('es-AR', {
  timeZone: TIMEZONE_COMERCIAL,
  dateStyle: 'short',
  timeStyle: 'short',
});

const FORMATO_FECHA_HOY = new Intl.DateTimeFormat('en-US', {
  timeZone: TIMEZONE_COMERCIAL,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Formatea un timestamp ISO UTC de auditoría (fechaAnulacion) a fecha/hora en San Luis. */
export function formatearFechaHoraAuditoria(isoUtc: string): string {
  const fecha = new Date(isoUtc);
  if (Number.isNaN(fecha.getTime())) {
    return isoUtc;
  }
  return FORMATO_AUDITORIA.format(fecha);
}

/** Fecha comercial de hoy (YYYY-MM-DD) en San Luis, solo para guía UX (no como regla de negocio). */
export function obtenerFechaComercialHoy(): string {
  const partes = FORMATO_FECHA_HOY.formatToParts(new Date());
  const anio = partes.find((p) => p.type === 'year')?.value;
  const mes = partes.find((p) => p.type === 'month')?.value;
  const dia = partes.find((p) => p.type === 'day')?.value;

  if (!anio || !mes || !dia) {
    return '';
  }

  return `${anio}-${mes}-${dia}`;
}
