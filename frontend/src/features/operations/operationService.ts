import { apiClient } from '../../services/apiClient';
import type {
  AdminOperationDetail,
  AdminOperationSummary,
  Operation,
  OperationCreateInput,
} from './types';

export const operationService = {
  list(signal?: AbortSignal): Promise<AdminOperationSummary[]> {
    return apiClient.get<AdminOperationSummary[]>('/operations', { signal });
  },

  getById(id: number, signal?: AbortSignal): Promise<AdminOperationDetail> {
    return apiClient.get<AdminOperationDetail>(`/operations/${id}`, { signal });
  },

  create(input: OperationCreateInput): Promise<Operation> {
    return apiClient.post<Operation>('/operations', input);
  },

  closeRental(id: number): Promise<Operation> {
    return apiClient.post<Operation>(`/operations/${id}/close`);
  },
};
