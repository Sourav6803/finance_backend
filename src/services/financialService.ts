// import { FinancialRecord, IFinancialRecord, TransactionType } from '../models/FinancialRecord';
// import { AuditLog, ActionType } from '../models/AuditLog';
// import { cacheDelete } from '../config/redis';
// import logger from '../config/logger';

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


import { FinancialRecord, IFinancialRecord, TransactionType } from '../models/FinancialRecord';
import { AuditLog, ActionType } from '../models/AuditLog';
import { cacheDelete } from '../config/redis';
import logger from '../config/logger';
import mongoose from 'mongoose';

export class FinancialService {
  async createRecord(recordData: Partial<IFinancialRecord>, creatorId: string): Promise<IFinancialRecord> {
    const record = new FinancialRecord(recordData);
    await record.save();
    
    // Invalidate cache
    await cacheDelete(`cache:*${recordData.userId}*`);
    
    await this.logAudit(creatorId, ActionType.CREATE, 'FinancialRecord', record.id, {
      forUser: recordData.userId,
      amount: recordData.amount,
      type: recordData.type
    });
    
    logger.info(`Financial record created: ${record.id} by ${creatorId} for user ${recordData.userId}`);
    
    return record;
  }
  
  async getRecords(userId: string, filters: any, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;
    const query: any = { userId: new mongoose.Types.ObjectId(userId) };
    
    if (filters.type) query.type = filters.type;
    if (filters.category) query.category = filters.category;
    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = new Date(filters.startDate);
      if (filters.endDate) query.date.$lte = new Date(filters.endDate);
    }
    if (filters.minAmount || filters.maxAmount) {
      query.amount = {};
      if (filters.minAmount) query.amount.$gte = filters.minAmount;
      if (filters.maxAmount) query.amount.$lte = filters.maxAmount;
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
      FinancialRecord.find(query).skip(skip).limit(limit).sort({ date: -1 }),
      FinancialRecord.countDocuments(query)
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
  
  async getRecordById(id: string, userId: string): Promise<IFinancialRecord | null> {
    return FinancialRecord.findOne({ _id: id, userId: new mongoose.Types.ObjectId(userId) });
  }
  
  async getRecordByIdAdmin(id: string): Promise<IFinancialRecord | null> {
    return FinancialRecord.findById(id);
  }
  
  async updateRecord(id: string, updates: Partial<IFinancialRecord>, userId: string): Promise<IFinancialRecord | null> {
    const record = await FinancialRecord.findOneAndUpdate(
      { _id: id, userId: new mongoose.Types.ObjectId(userId) },
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    if (record) {
      await cacheDelete(`cache:*${userId}*`);
      await this.logAudit(userId, ActionType.UPDATE, 'FinancialRecord', id, updates);
      logger.info(`Financial record updated: ${id} by user ${userId}`);
    }
    
    return record;
  }
  
  async updateRecordAdmin(id: string, updates: Partial<IFinancialRecord>, adminId: string): Promise<IFinancialRecord | null> {
    const record = await FinancialRecord.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    
    if (record) {
      await cacheDelete(`cache:*${record.userId}*`);
      await this.logAudit(adminId, ActionType.UPDATE, 'FinancialRecord', id, { 
        ...updates, 
        adminAction: true,
        originalUserId: record.userId 
      });
      logger.info(`Financial record updated: ${id} by admin ${adminId} for user ${record.userId}`);
    }
    
    return record;
  }
  
  async deleteRecord(id: string, userId: string): Promise<boolean> {
    const result = await FinancialRecord.findOneAndDelete({ _id: id, userId: new mongoose.Types.ObjectId(userId) });
    
    if (result) {
      await cacheDelete(`cache:*${userId}*`);
      await this.logAudit(userId, ActionType.DELETE, 'FinancialRecord', id);
      logger.info(`Financial record deleted: ${id} by user ${userId}`);
    }
    
    return !!result;
  }
  
  async deleteRecordAdmin(id: string, adminId: string): Promise<boolean> {
    const record = await FinancialRecord.findById(id);
    if (!record) return false;
    
    const result = await FinancialRecord.findByIdAndDelete(id);
    
    if (result) {
      await cacheDelete(`cache:*${record.userId}*`);
      await this.logAudit(adminId, ActionType.DELETE, 'FinancialRecord', id, {
        adminAction: true,
        originalUserId: record.userId
      });
      logger.info(`Financial record deleted: ${id} by admin ${adminId} for user ${record.userId}`);
    }
    
    return !!result;
  }
  
  private async logAudit(userId: string, action: ActionType, resource: string, resourceId?: string, details?: any) {
    const auditLog = new AuditLog({
      userId,
      action,
      resource,
      resourceId,
      details
    });
    await auditLog.save();
  }
}