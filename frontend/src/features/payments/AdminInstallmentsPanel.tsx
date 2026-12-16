import { useState } from 'react';
import InstallmentTable from '../../components/InstallmentTable';
import type { AdminOperationDetail } from '../operations/types';
import PaymentHistoryCell from './PaymentHistoryCell';
import RegisterPaymentDialog from './RegisterPaymentDialog';
import VoidPaymentDialog from './VoidPaymentDialog';
import type { AdminInstallment, Payment } from './types';
import './Payments.css';

interface AdminInstallmentsPanelProps {
  operacion: AdminOperationDetail;
  onPaymentMutated: (mensajeExito: string) => Promise<void>;
  recargando: boolean;
}

interface PagoSeleccionadoParaAnular {
  cuota: AdminInstallment;
  pago: Payment;
}

export default function AdminInstallmentsPanel({
  operacion,
  onPaymentMutated,
  recargando,
}: AdminInstallmentsPanelProps) {
  const [cuotaParaPagar, setCuotaParaPagar] = useState<AdminInstallment | null>(null);
  const [pagoParaAnular, setPagoParaAnular] = useState<PagoSeleccionadoParaAnular | null>(null);

  const operacionCerrada = operacion.fechaFinalizacion !== null;
  const cuotasSinPagoVigente = operacion.cuotas.filter(
    (cuota) => !cuota.pagos.some((pago) => pago.fechaAnulacion === null)
  ).length;
  const esUltimaCuotaVenta =
    !operacionCerrada && operacion.tipoOperacion === 'VENTA' && cuotasSinPagoVigente === 1;

  function handleRegistroExitoso() {
    const cuotaRegistrada = cuotaParaPagar;
    setCuotaParaPagar(null);
    const mensaje =
      cuotaRegistrada && esUltimaCuotaVenta
        ? `Pago de la cuota #${cuotaRegistrada.numeroCuota} registrado correctamente. La venta completó todas sus cuotas.`
        : cuotaRegistrada
          ? `Pago de la cuota #${cuotaRegistrada.numeroCuota} registrado correctamente.`
          : 'Pago registrado correctamente.';
    void onPaymentMutated(mensaje);
  }

  function handleAnulacionExitosa() {
    const seleccion = pagoParaAnular;
    setPagoParaAnular(null);
    const mensaje = seleccion
      ? `Pago de la cuota #${seleccion.cuota.numeroCuota} anulado correctamente.`
      : 'Pago anulado correctamente.';
    void onPaymentMutated(mensaje);
  }

  return (
    <div className="payments-panel">
      {operacionCerrada && (
        <p className="payments-panel__aviso-cerrada" role="note">
          Esta operación está cerrada y no admite nuevos pagos ni anulaciones. Se muestra el
          historial completo en modo de solo lectura.
        </p>
      )}

      <InstallmentTable
        cuotas={operacion.cuotas}
        columnaExtraTitulo="Pagos e historial"
        renderColumnaExtra={(cuota) => <PaymentHistoryCell pagos={cuota.pagos} />}
        renderAcciones={(cuota) => {
          if (operacionCerrada) {
            return <span className="payment-action__cerrada">Operación cerrada</span>;
          }

          const pagoVigente = cuota.pagos.find((pago) => pago.fechaAnulacion === null) ?? null;

          if (pagoVigente === null) {
            return (
              <button
                type="button"
                className="operations__boton payment-action__btn"
                disabled={recargando}
                onClick={() => setCuotaParaPagar(cuota)}
              >
                Registrar pago
              </button>
            );
          }

          return (
            <button
              type="button"
              className="operations__boton-peligro payment-action__btn"
              disabled={recargando}
              onClick={() => setPagoParaAnular({ cuota, pago: pagoVigente })}
            >
              Anular pago
            </button>
          );
        }}
      />

      {cuotaParaPagar && (
        <RegisterPaymentDialog
          cuota={cuotaParaPagar}
          esUltimaCuotaVenta={esUltimaCuotaVenta}
          onClose={() => setCuotaParaPagar(null)}
          onSuccess={handleRegistroExitoso}
        />
      )}

      {pagoParaAnular && (
        <VoidPaymentDialog
          cuota={pagoParaAnular.cuota}
          pago={pagoParaAnular.pago}
          onClose={() => setPagoParaAnular(null)}
          onSuccess={handleAnulacionExitosa}
        />
      )}
    </div>
  );
}
