export type OperationType = 'VENTA' | 'ALQUILER';

export type PropertyStatus = 'DISPONIBLE' | 'VENDIDA' | 'ALQUILADA';

export type PropertySortOrder = 'asc' | 'desc';

export interface PropertyType {
    id: number;
    nombre: string;
}

export interface PropertySummary {
    id: number;
    titulo: string;
    tipoPropiedad: PropertyType;
    tipoOperacion: OperationType;
    precio: number;
    localidad: string;
    superficieTotal: number;
    dormitorios: number | null;
    banos: number | null;
    imagenPrincipal: string;
}

export interface Property extends PropertySummary {
    descripcion: string;
    direccion: string;
    superficieCubierta: number | null;
    imagenSecundaria: string;
    imagenTerciaria: string;
    estado: PropertyStatus;
    activo: boolean;
    destacada: boolean;
}

export interface PropertyFilters {
    query?: string;
    tipoPropiedadId?: number;
    tipoOperacion?: OperationType;
    localidad?: string;
    precioMin?: number;
    precioMax?: number;
    orden?: PropertySortOrder;
}

export interface PropertyCreateInput {
    tipoPropiedadId: number;
    titulo: string;
    descripcion: string;
    localidad: string;
    direccion: string;
    precio: number;
    tipoOperacion: OperationType;
    superficieTotal: number;
    superficieCubierta: number | null;
    dormitorios: number | null;
    banos: number | null;
    imagenPrincipal: string;
    imagenSecundaria: string;
    imagenTerciaria: string;
    destacada: boolean;
}

export type PropertyUpdateInput = PropertyCreateInput;
