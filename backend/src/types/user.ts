export type UserRole = 'ADMIN' | 'CLIENTE';

export interface UserRow {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    contrasenaHash: string;
    rol: UserRole;
    requiereCambioContrasena: number;
    versionCredencial: number;
}

export interface UserSummary {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: UserRole;
    requiereCambioContrasena: boolean;
}

export interface AuthIdentity {
    id: number;
    rol: UserRole;
    requiereCambioContrasena: boolean;
    versionCredencial: number;
}

export interface ClientReference {
    id: number;
    nombre: string;
    apellido: string;
}
export interface ClientCreateInput {
    nombre: string;
    apellido: string;
    email: string;
}
export interface ClientCreateResult {
    user: UserSummary;
    temporaryPassword: string;
}