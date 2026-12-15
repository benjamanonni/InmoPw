// Tipos del módulo de propiedades: copian el JSON de la API S2 (US15), con los mismos nombres de campos.
// Solo describen datos: TypeScript no valida en ejecución lo que llega de la API.

export type OperationType = 'VENTA' | 'ALQUILER';

export type PropertyStatus = 'DISPONIBLE' | 'VENDIDA' | 'ALQUILADA';

export interface PropertyType {
  id: number;
  nombre: string;
}

export interface Property {
  id: number;
  titulo: string;
  descripcion: string;
  tipoPropiedad: PropertyType;
  tipoOperacion: OperationType;
  /** Entero en centavos (ej.: 15000000 = $ 150.000,00). */
  precio: number;
  localidad: string;
  direccion: string;
  superficieTotal: number;
  /** null cuando no aplica al tipo (terreno). */
  superficieCubierta: number | null;
  /** null cuando no aplica al tipo (oficina y terreno). */
  dormitorios: number | null;
  /** null cuando no aplica al tipo (terreno). */
  banos: number | null;
  imagenPrincipal: string;
  imagenSecundaria: string;
  imagenTerciaria: string;
  /** Estado comercial: lo cambia la API con las operaciones, nunca la pantalla. */
  estado: PropertyStatus;
  /** false = dado de baja (baja lógica). */
  activo: boolean;
  destacada: boolean;
}

/** Lo que se envía en POST /api/properties. Sin id, estado ni activo: los decide la API. */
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

/** PUT /api/properties/:id recibe todos los campos, igual que el alta. */
export type PropertyUpdateInput = PropertyCreateInput;
