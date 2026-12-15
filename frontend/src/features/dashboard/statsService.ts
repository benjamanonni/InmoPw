import { apiClient } from '../../services/apiClient';
import type { DashboardStats } from './types';

export const statsService = {

    getStats(): Promise<DashboardStats> {
        return apiClient.get<DashboardStats>('/stats');
    }

};