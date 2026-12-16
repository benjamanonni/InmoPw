import { apiClient } from '../../services/apiClient';
import type { Payment, RegisterPaymentInput, VoidPaymentInput } from './types';

export const paymentService = {
  registerPayment(cuotaId: number, input?: RegisterPaymentInput): Promise<Payment> {
    const fechaPago = input?.fechaPago?.trim();
    if (fechaPago) {
      return apiClient.post<Payment>(`/installments/${cuotaId}/payments`, { fechaPago });
    }
    return apiClient.post<Payment>(`/installments/${cuotaId}/payments`);
  },

  voidPayment(pagoId: number, input: VoidPaymentInput): Promise<Payment> {
    return apiClient.post<Payment>(`/payments/${pagoId}/void`, {
      motivo: input.motivo.trim(),
    });
  },
};
