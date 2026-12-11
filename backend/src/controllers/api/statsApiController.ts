import type { Request, Response } from 'express';
import { statsService } from '../../services/statsService.js';

export const statsApiController = {
    getDashboardStats(_req: Request, res: Response): void {
        res.json(statsService.getDashboardStats());
    },
};
