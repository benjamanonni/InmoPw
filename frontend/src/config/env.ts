const BASE_POR_DEFECTO = '/api';

function normalizarBase(valor: string | undefined): string {
  const base = valor?.trim() || BASE_POR_DEFECTO;
  return base.replace(/\/+$/, '');
}

export const API_BASE_URL = normalizarBase(import.meta.env.VITE_API_BASE_URL);

export const SITIO_PUBLICO_URL = /^https?:\/\//i.test(API_BASE_URL) ? new URL('/', API_BASE_URL).href : '/';
