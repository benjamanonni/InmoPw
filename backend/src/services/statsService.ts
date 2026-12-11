import { statsModel } from '../models/statsModel.js';
import type { DashboardStats } from '../types/stats.js';
import { getLocalToday } from '../utils/commercialDates.js';

export const statsService = {
    getDashboardStats(): DashboardStats {
        return statsModel.getDashboardStats(getLocalToday());
    },
};
