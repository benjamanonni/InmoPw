import {
  formatearFechaComercial,
  formatearFechaHoraAuditoria,
  formatearImporte,
} from './paymentFormat';
import type { Payment } from './types';

interface PaymentHistoryCellProps {
  pagos: readonly Payment[];
}

export default function PaymentHistoryCell({ pagos }: PaymentHistoryCellProps) {
  if (pagos.length === 0) {
    return <span className="payment-history__vacio">Sin pagos registrados</span>;
  }

  return (
    <ul className="payment-history" aria-label="Historial de pagos de la cuota">
      {pagos.map((pago) => {
        const esAnulado = pago.fechaAnulacion !== null;

        return (
          <li
            key={pago.id}
            className={`payment-history__item ${
              esAnulado ? 'payment-history__item--anulado' : 'payment-history__item--vigente'
            }`}
          >
            <div className="payment-history__cabecera">
              <span
                className={`payment-badge ${
                  esAnulado ? 'payment-badge--anulado' : 'payment-badge--vigente'
                }`}
              >
                {esAnulado ? 'Anulado' : 'Vigente'}
              </span>
              <span className="payment-history__monto">{formatearImporte(pago.importe)}</span>
              <span className="payment-history__fecha">
                {formatearFechaComercial(pago.fechaPago)}
              </span>
            </div>

            <p className="payment-history__meta">
              Registrado por Admin #{pago.administradorId}
            </p>

            {esAnulado && pago.fechaAnulacion !== null && (
              <div className="payment-history__auditoria">
                <p className="payment-history__meta">
                  <strong>Motivo:</strong> {pago.motivoAnulacion}
                </p>
                <p className="payment-history__meta">
                  Anulado por Admin #{pago.administradorAnulacionId} · Fecha (San Luis):{' '}
                  {formatearFechaHoraAuditoria(pago.fechaAnulacion)}
                </p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
