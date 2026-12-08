import type { AdminInstallment, ClientInstallment } from './installment.js';
import type { OperationType } from './property.js';
import type { ClientReference } from './user.js';

export interface OperationRow {
    id: number;
    propiedadId: number;
    clienteId: number;
    tipoOperacion: OperationType;
    fechaInicio: string;
    fechaFinalizacion: string | null;
    importeAcordado: number;
    cantidadCuotas: number;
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

export interface PropertyReference {
    id: number;
    titulo: string;
    localidad: string;
    direccion: string;
}

export interface AdminOperationSummary extends Operation {
    propiedad: PropertyReference;
    cliente: ClientReference;
}

export interface AdminOperationDetail extends AdminOperationSummary {
    cuotas: AdminInstallment[];
}

export interface ClientOperationSummary extends Operation {
    propiedad: PropertyReference;
}

export interface ClientOperationDetail extends ClientOperationSummary {
    cuotas: ClientInstallment[];
}