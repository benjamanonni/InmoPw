export type UserRole = 'ADMIN' | 'CLIENTE';

export interface UserSummary {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: UserRole;
    requiereCambioContrasena: boolean;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResult {
    token: string;
    user: UserSummary;
}

export interface ChangePasswordInput {
    currentPassword: string;
    newPassword: string;
}
