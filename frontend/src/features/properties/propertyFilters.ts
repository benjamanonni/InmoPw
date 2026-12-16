import type { Property, PropertyStatus } from './types';

// Búsqueda y filtros del listado. Se calculan en el navegador sobre la lista ya cargada:
// la API admin devuelve todas las propiedades y no recibe filtros.

export type FiltroEstado = 'TODOS' | PropertyStatus;
export type FiltroSituacion = 'TODAS' | 'ACTIVAS' | 'BAJAS';

export interface FiltrosPropiedades {
  texto: string;
  estado: FiltroEstado;
  situacion: FiltroSituacion;
}

export const FILTROS_INICIALES: FiltrosPropiedades = { texto: '', estado: 'TODOS', situacion: 'TODAS' };

/** Minúsculas y sin tildes: "Estación" y "estacion" se buscan igual. */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export function filtrarPropiedades(propiedades: Property[], filtros: FiltrosPropiedades): Property[] {
  const buscado = normalizar(filtros.texto);
  return propiedades.filter(
    (propiedad) =>
      (buscado === '' || normalizar(propiedad.titulo).includes(buscado)) &&
      (filtros.estado === 'TODOS' || propiedad.estado === filtros.estado) &&
      (filtros.situacion === 'TODAS' || (filtros.situacion === 'ACTIVAS') === propiedad.activo),
  );
}
