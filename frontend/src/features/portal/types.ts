import type {
  ClientInstallment,
  Operation,
  PropertyReference,
} from '../operations/types';

export type {
  ClientInstallment,
  ClientPaymentSummary,
  Installment,
  InstallmentStatus,
  Operation,
  OperationType,
  PropertyReference,
} from '../operations/types';

export interface ClientOperationSummary extends Operation {
  propiedad: PropertyReference;
}

export interface ClientOperationDetail extends ClientOperationSummary {
  cuotas: ClientInstallment[];
}
