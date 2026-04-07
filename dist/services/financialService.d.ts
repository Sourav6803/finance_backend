import { IFinancialRecord } from '../models/FinancialRecord';
import mongoose from 'mongoose';
export declare class FinancialService {
    createRecord(recordData: Partial<IFinancialRecord>, creatorId: string): Promise<IFinancialRecord>;
    getRecords(userId: string, filters: any, page?: number, limit?: number): Promise<{
        records: (mongoose.Document<unknown, {}, IFinancialRecord, {}, {}> & IFinancialRecord & Required<{
            _id: mongoose.Types.ObjectId;
        }> & {
            __v: number;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            pages: number;
        };
    }>;
    getRecordById(id: string, userId: string): Promise<IFinancialRecord | null>;
    getRecordByIdAdmin(id: string): Promise<IFinancialRecord | null>;
    updateRecord(id: string, updates: Partial<IFinancialRecord>, userId: string): Promise<IFinancialRecord | null>;
    updateRecordAdmin(id: string, updates: Partial<IFinancialRecord>, adminId: string): Promise<IFinancialRecord | null>;
    deleteRecord(id: string, userId: string): Promise<boolean>;
    deleteRecordAdmin(id: string, adminId: string): Promise<boolean>;
    private logAudit;
}
//# sourceMappingURL=financialService.d.ts.map