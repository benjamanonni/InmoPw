export interface PaymentRow {
    id: number;
    cuotaId: number;
    administradorId: number;
    fechaPago: string;
    importe: number;
    fechaAnulacion: string | null;
    administradorAnulacionId: number | null;
    motivoAnulacion: string | null;
}

export interface Payment {
    id: number;
    cuotaId: number;
    administradorId: number;
    fechaPago: string;
    importe: number;
    fechaAnulacion: string | null;
    administradorAnulacionId: number | null;
    motivoAnulacion: string | null;
}

export interface ClientPaymentSummary {
    id: number;
    fechaPago: string;
    importe: number;
}