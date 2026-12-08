import type { ClientPaymentSummary, Payment } from './payment.js';

export type InstallmentStatus = 'PAGADA' | 'VENCIDA' | 'PENDIENTE';

export interface InstallmentRow {
    id: number;
    operacionId: number;
    numeroCuota: number;
    fechaVencimiento: string;
    importe: number;
}

export interface InstallmentWithStatusRow extends InstallmentRow {
    estado: InstallmentStatus;
}

export interface Installment {
    id: number;
    operacionId: number;
    numeroCuota: number;
    fechaVencimiento: string;
    importe: number;
    estado: InstallmentStatus;
}

export interface AdminInstallment extends Installment {
    pagos: Payment[];
}

export interface ClientInstallment extends Installment {
    pago: ClientPaymentSummary | null;
}