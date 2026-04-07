"use strict";
// import { FinancialRecord, IFinancialRecord, TransactionType } from '../models/FinancialRecord';
// import { AuditLog, ActionType } from '../models/AuditLog';
// import { cacheDelete } from '../config/redis';
// import logger from '../config/logger';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialService = void 0;
// export class FinancialService {
//   async createRecord(recordData: Partial<IFinancialRecord>, userId: string): Promise<IFinancialRecord> {
//     const record = new FinancialRecord({
//       ...recordData,
//       userId
//     });
//     await record.save();
//     // Invalidate cache
//     await cacheDelete(`cache:*${userId}*`);
//     await this.logAudit(userId, ActionType.CREATE, 'FinancialRecord', record.id);
//     logger.info(`Financial record created: ${record.id} by user ${userId}`);
//     return record;
//   }
//   async getRecords(userId: string, filters: any, page: number = 1, limit: number = 50) {
//     const skip = (page - 1) * limit;
//     const query: any = { userId };
//     if (filters.type) query.type = filters.type;
//     if (filters.category) query.category = filters.category;
//     if (filters.startDate || filters.endDate) {
//       query.date = {};
//       if (filters.startDate) query.date.$gte = new Date(filters.startDate);
//       if (filters.endDate) query.date.$lte = new Date(filters.endDate);
//     }
//     if (filters.minAmount || filters.maxAmount) {
//       query.amount = {};
//       if (filters.minAmount) query.amount.$gte = filters.minAmount;
//       if (filters.maxAmount) query.amount.$lte = filters.maxAmount;
//     }
//     if (filters.search) {
//       query.$or = [
//         { description: { $regex: filters.search, $options: 'i' } },
//         { notes: { $regex: filters.search, $options: 'i' } }
//       ];
//     }
//     if (filters.tags) {
//       query.tags = { $in: filters.tags.split(',') };
//     }
//     const [records, total] = await Promise.all([
//       FinancialRecord.find(query).skip(skip).limit(limit).sort({ date: -1 }),
//       FinancialRecord.countDocuments(query)
//     ]);
//     return {
//       records,
//       pagination: {
//         page,
//         limit,
//         total,
//         pages: Math.ceil(total / limit)
//       }
//     };
//   }
//   async getRecordById(id: string, userId: string): Promise<IFinancialRecord | null> {
//     return FinancialRecord.findOne({ _id: id, userId });
//   }
//   async updateRecord(id: string, updates: Partial<IFinancialRecord>, userId: string): Promise<IFinancialRecord | null> {
//     const record = await FinancialRecord.findOneAndUpdate(
//       { _id: id, userId },
//       { $set: updates },
//       { new: true, runValidators: true }
//     );
//     if (record) {
//       await cacheDelete(`cache:*${userId}*`);
//       await this.logAudit(userId, ActionType.UPDATE, 'FinancialRecord', id);
//       logger.info(`Financial record updated: ${id} by user ${userId}`);
//     }
//     return record;
//   }
//   async deleteRecord(id: string, userId: string): Promise<boolean> {
//     const result = await FinancialRecord.findOneAndDelete({ _id: id, userId });
//     if (result) {
//       await cacheDelete(`cache:*${userId}*`);
//       await this.logAudit(userId, ActionType.DELETE, 'FinancialRecord', id);
//       logger.info(`Financial record deleted: ${id} by user ${userId}`);
//     }
//     return !!result;
//   }
//   private async logAudit(userId: string, action: ActionType, resource: string, resourceId?: string) {
//     const auditLog = new AuditLog({
//       userId,
//       action,
//       resource,
//       resourceId
//     });
//     await auditLog.save();
//   }
// }
const FinancialRecord_1 = require("../models/FinancialRecord");
const AuditLog_1 = require("../models/AuditLog");
const redis_1 = require("../config/redis");
const logger_1 = __importDefault(require("../config/logger"));
const mongoose_1 = __importDefault(require("mongoose"));
class FinancialService {
    async createRecord(recordData, creatorId) {
        const record = new FinancialRecord_1.FinancialRecord(recordData);
        await record.save();
        // Invalidate cache
        await (0, redis_1.cacheDelete)(`cache:*${recordData.userId}*`);
        await this.logAudit(creatorId, AuditLog_1.ActionType.CREATE, 'FinancialRecord', record.id, {
            forUser: recordData.userId,
            amount: recordData.amount,
            type: recordData.type
        });
        logger_1.default.info(`Financial record created: ${record.id} by ${creatorId} for user ${recordData.userId}`);
        return record;
    }
    async getRecords(userId, filters, page = 1, limit = 50) {
        const skip = (page - 1) * limit;
        const query = { userId: new mongoose_1.default.Types.ObjectId(userId) };
        if (filters.type)
            query.type = filters.type;
        if (filters.category)
            query.category = filters.category;
        if (filters.startDate || filters.endDate) {
            query.date = {};
            if (filters.startDate)
                query.date.$gte = new Date(filters.startDate);
            if (filters.endDate)
                query.date.$lte = new Date(filters.endDate);
        }
        if (filters.minAmount || filters.maxAmount) {
            query.amount = {};
            if (filters.minAmount)
                query.amount.$gte = filters.minAmount;
            if (filters.maxAmount)
                query.amount.$lte = filters.maxAmount;
        }
        if (filters.search) {
            query.$or = [
                { description: { $regex: filters.search, $options: 'i' } },
                { notes: { $regex: filters.search, $options: 'i' } }
            ];
        }
        if (filters.tags) {
            query.tags = { $in: filters.tags.split(',') };
        }
        const [records, total] = await Promise.all([
            FinancialRecord_1.FinancialRecord.find(query).skip(skip).limit(limit).sort({ date: -1 }),
            FinancialRecord_1.FinancialRecord.countDocuments(query)
        ]);
        return {
            records,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        };
    }
    async getRecordById(id, userId) {
        return FinancialRecord_1.FinancialRecord.findOne({ _id: id, userId: new mongoose_1.default.Types.ObjectId(userId) });
    }
    async getRecordByIdAdmin(id) {
        return FinancialRecord_1.FinancialRecord.findById(id);
    }
    async updateRecord(id, updates, userId) {
        const record = await FinancialRecord_1.FinancialRecord.findOneAndUpdate({ _id: id, userId: new mongoose_1.default.Types.ObjectId(userId) }, { $set: updates }, { new: true, runValidators: true });
        if (record) {
            await (0, redis_1.cacheDelete)(`cache:*${userId}*`);
            await this.logAudit(userId, AuditLog_1.ActionType.UPDATE, 'FinancialRecord', id, updates);
            logger_1.default.info(`Financial record updated: ${id} by user ${userId}`);
        }
        return record;
    }
    async updateRecordAdmin(id, updates, adminId) {
        const record = await FinancialRecord_1.FinancialRecord.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true });
        if (record) {
            await (0, redis_1.cacheDelete)(`cache:*${record.userId}*`);
            await this.logAudit(adminId, AuditLog_1.ActionType.UPDATE, 'FinancialRecord', id, {
                ...updates,
                adminAction: true,
                originalUserId: record.userId
            });
            logger_1.default.info(`Financial record updated: ${id} by admin ${adminId} for user ${record.userId}`);
        }
        return record;
    }
    async deleteRecord(id, userId) {
        const result = await FinancialRecord_1.FinancialRecord.findOneAndDelete({ _id: id, userId: new mongoose_1.default.Types.ObjectId(userId) });
        if (result) {
            await (0, redis_1.cacheDelete)(`cache:*${userId}*`);
            await this.logAudit(userId, AuditLog_1.ActionType.DELETE, 'FinancialRecord', id);
            logger_1.default.info(`Financial record deleted: ${id} by user ${userId}`);
        }
        return !!result;
    }
    async deleteRecordAdmin(id, adminId) {
        const record = await FinancialRecord_1.FinancialRecord.findById(id);
        if (!record)
            return false;
        const result = await FinancialRecord_1.FinancialRecord.findByIdAndDelete(id);
        if (result) {
            await (0, redis_1.cacheDelete)(`cache:*${record.userId}*`);
            await this.logAudit(adminId, AuditLog_1.ActionType.DELETE, 'FinancialRecord', id, {
                adminAction: true,
                originalUserId: record.userId
            });
            logger_1.default.info(`Financial record deleted: ${id} by admin ${adminId} for user ${record.userId}`);
        }
        return !!result;
    }
    async logAudit(userId, action, resource, resourceId, details) {
        const auditLog = new AuditLog_1.AuditLog({
            userId,
            action,
            resource,
            resourceId,
            details
        });
        await auditLog.save();
    }
}
exports.FinancialService = FinancialService;
//# sourceMappingURL=financialService.js.map