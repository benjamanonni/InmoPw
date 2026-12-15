import { apiClient } from '../../services/apiClient';
import type { DashboardStats } from './types';

export const statsService = {
    getStats(signal?: AbortSignal): Promise<DashboardStats> {
        return apiClient.get<DashboardStats>('/stats', { signal });
    },
};
