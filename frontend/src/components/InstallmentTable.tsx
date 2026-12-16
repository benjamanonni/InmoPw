import type { ReactNode } from 'react';
import {
  ETIQUETA_ESTADO_CUOTA,
  formatearFechaComercial,
  formatearImporte,
} from '../utils/commercialFormat';
import './InstallmentTable.css';

export interface InstallmentRowData {
  id: number;
  numeroCuota: number;
  fechaVencimiento: string;
  importe: number;
  estado: 'PAGADA' | 'VENCIDA' | 'PENDIENTE';
}

export interface InstallmentTableProps<T extends InstallmentRowData> {
  cuotas: readonly T[];
  caption?: string;
  columnaExtraTitulo?: string;
  renderColumnaExtra?: (cuota: T) => ReactNode;
  renderAcciones?: (cuota: T) => ReactNode;
}

export default function InstallmentTable<T extends InstallmentRowData>({
  cuotas,
  caption = 'Plan de cuotas de la operación',
  columnaExtraTitulo,
  renderColumnaExtra,
  renderAcciones,
}: InstallmentTableProps<T>) {
  const mostrarColumnaExtra = Boolean(columnaExtraTitulo && renderColumnaExtra);
  const mostrarAcciones = Boolean(renderAcciones);

  if (cuotas.length === 0) {
    return (
      <div className="installment-table__vacio">
        <p>No hay cuotas registradas para esta operación.</p>
      </div>
    );
  }

  return (
    <table className="installment-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Cuota</th>
          <th scope="col">Vencimiento</th>
          <th scope="col">Importe</th>
          <th scope="col">Estado</th>
          {mostrarColumnaExtra && <th scope="col">{columnaExtraTitulo}</th>}
          {mostrarAcciones && <th scope="col">Acciones</th>}
        </tr>
      </thead>
      <tbody>
        {cuotas.map((cuota) => (
          <tr key={cuota.id}>
            <td data-label="Cuota">#{cuota.numeroCuota}</td>
            <td data-label="Vencimiento">{formatearFechaComercial(cuota.fechaVencimiento)}</td>
            <td data-label="Importe">{formatearImporte(cuota.importe)}</td>
            <td data-label="Estado">
              <span
                className={`installment-table__badge installment-table__badge--${cuota.estado.toLowerCase()}`}
              >
                {ETIQUETA_ESTADO_CUOTA[cuota.estado]}
              </span>
            </td>
            {mostrarColumnaExtra && renderColumnaExtra && (
              <td data-label={columnaExtraTitulo}>{renderColumnaExtra(cuota)}</td>
            )}
            {mostrarAcciones && renderAcciones && (
              <td className="installment-table__acciones" data-label="Acciones">
                {renderAcciones(cuota)}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
