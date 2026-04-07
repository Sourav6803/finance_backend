import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
export declare class FinancialController {
    createRecord(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getRecords(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    getRecordById(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    updateRecord(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    deleteRecord(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
}
//# sourceMappingURL=financialController.d.ts.map