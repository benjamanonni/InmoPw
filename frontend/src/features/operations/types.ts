import type { OperationType } from '../properties/types';

export type { OperationType } from '../properties/types';

export type InstallmentStatus = 'PAGADA' | 'VENCIDA' | 'PENDIENTE';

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

export interface PropertyReference {
  id: number;
  titulo: string;
  localidad: string;
  direccion: string;
}

export interface ClientReference {
  id: number;
  nombre: string;
  apellido: string;
}

export interface Operation {
  id: number;
  propiedadId: number;
  clienteId: number;
  tipoOperacion: OperationType;
  fechaInicio: string;
  fechaFinalizacion: string | null;
  importeAcordado: number;
  cantidadCuotas: number;
}

export interface OperationCreateInput {
  propiedadId: number;
  clienteId: number;
}

export interface AdminOperationSummary extends Operation {
  propiedad: PropertyReference;
  cliente: ClientReference;
}

export interface AdminOperationDetail extends AdminOperationSummary {
  cuotas: AdminInstallment[];
}
