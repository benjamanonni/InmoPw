export type {
  AdminInstallment,
  Installment,
  InstallmentStatus,
  Payment,
} from '../operations/types';

/** Contrato de alta de pago: importe y administradorId los fija siempre el servidor. */
export interface RegisterPaymentInput {
  fechaPago?: string;
}

/** Contrato de anulación auditada de un pago vigente. */
export interface VoidPaymentInput {
  motivo: string;
}
