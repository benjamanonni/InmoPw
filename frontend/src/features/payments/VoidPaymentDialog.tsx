import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  formatearFechaComercial,
  formatearImporte,
  mensajeDeError,
} from './paymentFormat';
import { paymentService } from './paymentService';
import type { AdminInstallment, Payment } from './types';

interface VoidPaymentDialogProps {
  cuota: AdminInstallment;
  pago: Payment;
  onClose: () => void;
  onSuccess: (pago: Payment) => void;
}

export default function VoidPaymentDialog({
  cuota,
  pago,
  onClose,
  onSuccess,
}: VoidPaymentDialogProps) {
  const [motivo, setMotivo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const montadoRef = useRef(true);
  const enviandoRef = useRef(false);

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

    const motivoLimpio = motivo.trim();
    if (motivoLimpio === '') {
      setError('Ingresá un motivo obligatorio para anular el pago.');
      return;
    }

    enviandoRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const pagoAnulado = await paymentService.voidPayment(pago.id, { motivo: motivoLimpio });
      if (montadoRef.current) {
        onSuccess(pagoAnulado);
      }
    } catch (err) {
      if (montadoRef.current) {
        setError(mensajeDeError(err, 'No se pudo anular el pago.'));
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
        aria-labelledby="void-payment-title"
      >
        <h3 id="void-payment-title" className="payment-dialog__titulo">
          Anular pago de cuota #{cuota.numeroCuota}
        </h3>

        <dl className="payment-dialog__resumen">
          <div className="payment-dialog__resumen-fila">
            <dt>Cuota</dt>
            <dd>#{cuota.numeroCuota}</dd>
          </div>
          <div className="payment-dialog__resumen-fila">
            <dt>Fecha de pago original</dt>
            <dd>{formatearFechaComercial(pago.fechaPago)}</dd>
          </div>
          <div className="payment-dialog__resumen-fila">
            <dt>Importe original</dt>
            <dd>
              <strong>{formatearImporte(pago.importe)}</strong>
            </dd>
          </div>
          <div className="payment-dialog__resumen-fila">
            <dt>Registrado por</dt>
            <dd>Admin #{pago.administradorId}</dd>
          </div>
        </dl>

        <p className="payment-dialog__nota">
          No se borra el registro ni se realiza devolución automática. Se conservará el historial
          auditado y la cuota volverá a admitir un nuevo pago mientras la operación siga abierta.
        </p>

        <form className="payment-dialog__form" onSubmit={handleSubmit} noValidate>
          <div className="payment-dialog__campo">
            <label htmlFor="void-payment-reason">Motivo de anulación</label>
            <textarea
              id="void-payment-reason"
              name="motivo"
              rows={3}
              value={motivo}
              disabled={submitting}
              aria-invalid={Boolean(error && motivo.trim() === '')}
              placeholder="Ej.: Error en la fecha cargada o cuota equivocada"
              onChange={(event) => {
                setMotivo(event.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          {error && (
            <p role="alert" className="payment-dialog__error">
              {error}
            </p>
          )}

          <div className="payment-dialog__acciones">
            <button type="submit" className="operations__boton-peligro" disabled={submitting}>
              {submitting ? 'Anulando pago...' : 'Confirmar anulación'}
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
