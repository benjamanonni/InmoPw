import type { UserSummary } from '../auth/types';

export type { UserSummary } from '../auth/types';

export interface ClientCreateInput {
    nombre: string;
    apellido: string;
    email: string;
}

export interface ClientCreateResult {
    user: UserSummary;
    temporaryPassword: string;
}
