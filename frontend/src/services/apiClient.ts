import { API_BASE_URL } from '../config/env';
import type { ApiErrorBody } from '../types/api';
import { ApiError, NetworkError, isAbortError } from './httpErrors';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type TokenProvider = () => string | null;

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  auth?: boolean;
}

let tokenProvider: TokenProvider = () => null;
type AuthErrorHandler = (error: ApiError, requestToken: string, path: string) => void;
let authErrorHandler: AuthErrorHandler = () => {};

export function setAuthErrorHandler(handler: AuthErrorHandler): void {
    authErrorHandler = handler;
}

export function setTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

function construirUrl(path: string): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(path) || path.startsWith('//')) {
    throw new Error('apiClient solo acepta rutas de la API, no URLs completas.');
  }
  return `${API_BASE_URL}/${path.replace(/^\/+/, '')}`;
}

async function crearApiError(response: Response): Promise<ApiError> {
  try {
    const data = (await response.json()) as Partial<ApiErrorBody>;
    if (typeof data.error === 'string') {
      return new ApiError(response.status, data.error, typeof data.code === 'string' ? data.code : undefined);
    }
  } catch {
    // La respuesta no era JSON: se usa el mensaje genérico de abajo.
  }
  return new ApiError(response.status, 'Ocurrió un error inesperado. Intentá de nuevo más tarde.');
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, auth = true } = options;
  const url = construirUrl(path);

  const headers = new Headers({ Accept: 'application/json' });
  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  const requestToken = auth ? tokenProvider() : null;
  if (requestToken) {
    headers.set('Authorization', `Bearer ${requestToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError();
  }

  if (!response.ok) {
    const error = await crearApiError(response);
    if (requestToken && (error.status === 401 || error.status === 403)) {
      authErrorHandler(error, requestToken, path);
    }
    throw error;
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

type Opciones = Omit<RequestOptions, 'method' | 'body'>;

export const apiClient = {
  get: <T>(path: string, options?: Opciones) => apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Opciones) => apiRequest<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Opciones) => apiRequest<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Opciones) => apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T = void>(path: string, options?: Opciones) => apiRequest<T>(path, { ...options, method: 'DELETE' }),
};
