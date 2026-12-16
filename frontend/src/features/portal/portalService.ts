import { apiClient } from '../../services/apiClient';
import type { ClientOperationDetail, ClientOperationSummary } from './types';

export const portalService = {
  listOwnOperations(signal?: AbortSignal): Promise<ClientOperationSummary[]> {
    return apiClient.get<ClientOperationSummary[]>('/me/operations', { signal });
  },

  getOwnOperationById(id: number, signal?: AbortSignal): Promise<ClientOperationDetail> {
    return apiClient.get<ClientOperationDetail>(`/me/operations/${id}`, { signal });
  },
};
