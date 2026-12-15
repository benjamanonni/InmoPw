import { apiClient } from '../../services/apiClient';
import type { UserSummary, ClientCreateInput, ClientCreateResult } from './types';

export const clientService = {
    listClients(signal?: AbortSignal): Promise<UserSummary[]> {
        return apiClient.get<UserSummary[]>('/clients', { signal });
    },

    getClientById(id: number, signal?: AbortSignal): Promise<UserSummary> {
        return apiClient.get<UserSummary>(`/clients/${id}`, { signal });
    },

    createClient(input: ClientCreateInput, signal?: AbortSignal): Promise<ClientCreateResult> {
        return apiClient.post<ClientCreateResult>('/clients', input, { signal });
    },
};
