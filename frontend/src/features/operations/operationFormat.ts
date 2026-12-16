import { ApiError, NetworkError } from '../../services/httpErrors';

export {
  ETIQUETA_ESTADO_CUOTA,
  ETIQUETA_TIPO_OPERACION,
  formatearFechaComercial,
  formatearImporte,
} from '../../utils/commercialFormat';

/** Texto seguro de error para mostrar al usuario ante ApiError o NetworkError. */
export function mensajeDeError(error: unknown, porDefecto: string): string {
  return error instanceof ApiError || error instanceof NetworkError ? error.message : porDefecto;
}
