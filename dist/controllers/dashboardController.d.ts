import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
export declare class DashboardController {
    getSummary(req: AuthRequest, res: Response): Promise<void>;
    getTrends(req: AuthRequest, res: Response): Promise<void>;
    getCategoryBreakdown(req: AuthRequest, res: Response): Promise<void>;
    getRecentActivity(req: AuthRequest, res: Response): Promise<void>;
    getInsights(req: AuthRequest, res: Response): Promise<void>;
    exportData(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=dashboardController.d.ts.map