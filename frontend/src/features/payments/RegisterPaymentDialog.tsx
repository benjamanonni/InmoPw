import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  formatearFechaComercial,
  formatearImporte,
  mensajeDeError,
  obtenerFechaComercialHoy,
} from './paymentFormat';
import { paymentService } from './paymentService';
import type { AdminInstallment, Payment } from './types';

interface RegisterPaymentDialogProps {
  cuota: AdminInstallment;
  esUltimaCuotaVenta: boolean;
  onClose: () => void;
  onSuccess: (pago: Payment) => void;
}

const REGEX_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;

export default function RegisterPaymentDialog({
  cuota,
  esUltimaCuotaVenta,
  onClose,
  onSuccess,
}: RegisterPaymentDialogProps) {
  const [fechaPago, setFechaPago] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const montadoRef = useRef(true);
  const enviandoRef = useRef(false);
  const fechaHoy = obtenerFechaComercialHoy();

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !enviandoRef.current) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviandoRef.current) {
      return;
    }

    const fechaLimpia = fechaPago.trim();
    if (fechaLimpia !== '' && !REGEX_FECHA_ISO.test(fechaLimpia)) {
      setError('Ingresá una fecha válida en formato AAAA-MM-DD o dejá el campo vacío.');
      return;
    }

    enviandoRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const pagoCreado = await paymentService.registerPayment(
        cuota.id,
        fechaLimpia !== '' ? { fechaPago: fechaLimpia } : undefined
      );
      if (montadoRef.current) {
        onSuccess(pagoCreado);
      }
    } catch (err) {
      if (montadoRef.current) {
        setError(mensajeDeError(err, 'No se pudo registrar el pago de la cuota.'));
      }
    } finally {
      enviandoRef.current = false;
      if (montadoRef.current) {
        setSubmitting(false);
      }
    }
  }

  return (
    <div
      className="payment-dialog__overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        className="payment-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-payment-title"
      >
        <h3 id="register-payment-title" className="payment-dialog__titulo">
          Registrar pago de cuota #{cuota.numeroCuota}
        </h3>

        <dl className="payment-dialog__resumen">
          <div className="payment-dialog__resumen-fila">
            <dt>Cuota</dt>
            <dd>#{cuota.numeroCuota}</dd>
          </div>
          <div className="payment-dialog__resumen-fila">
            <dt>Vencimiento</dt>
            <dd>{formatearFechaComercial(cuota.fechaVencimiento)}</dd>
          </div>
          <div className="payment-dialog__resumen-fila">
            <dt>Importe exacto a registrar</dt>
            <dd>
              <strong>{formatearImporte(cuota.importe)}</strong>
            </dd>
          </div>
        </dl>

        <p className="payment-dialog__nota">
          El importe completo de la cuota y tu usuario administrador se asignan automáticamente en
          el servidor (no se admiten pagos parciales).
        </p>

        {esUltimaCuotaVenta && (
          <div className="payment-dialog__alerta-cierre" role="note">
            <strong>Última cuota pendiente de la venta:</strong> al registrar este pago la venta
            completará todas sus cuotas, se cerrará automáticamente manteniendo la propiedad como
            vendida y <strong>no se podrán anular pagos después del cierre</strong>.
          </div>
        )}

        <form className="payment-dialog__form" onSubmit={handleSubmit} noValidate>
          <div className="payment-dialog__campo">
            <label htmlFor="register-payment-date">Fecha efectiva de pago (opcional)</label>
            <input
              id="register-payment-date"
              name="fechaPago"
              type="date"
              max={fechaHoy || undefined}
              value={fechaPago}
              disabled={submitting}
              onChange={(event) => {
                setFechaPago(event.target.value);
                if (error) setError('');
              }}
            />
            <p className="payment-dialog__ayuda">
              Opcional. Si se deja vacía, se registra con la fecha comercial actual del servidor.
            </p>
          </div>

          {error && (
            <p role="alert" className="payment-dialog__error">
              {error}
            </p>
          )}

          <div className="payment-dialog__acciones">
            <button type="submit" className="operations__boton" disabled={submitting}>
              {submitting ? 'Registrando pago...' : 'Confirmar pago'}
            </button>
            <button
              type="button"
              className="operations__boton-secundario"
              disabled={submitting}
              onClick={onClose}
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
