// import { Response } from 'express';
// import { AuthRequest } from '../middlewares/auth';
// import { FinancialService } from '../services/financialService';
// import { validationResult } from 'express-validator';

// const financialService = new FinancialService();

// export class FinancialController {
//   async createRecord(req: AuthRequest, res: Response) {
//     try {
//       const errors = validationResult(req);
//       if (!errors.isEmpty()) {
//         return res.status(400).json({ errors: errors.array() });
//       }
      
//       const record = await financialService.createRecord(req.body, req.user.id);
      
//       res.status(201).json({
//         success: true,
//         data: record
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: error.message
//       });
//     }
//   }
  
//   async getRecords(req: AuthRequest, res: Response) {
//     try {
//       const page = parseInt(req.query.page as string) || 1;
//       const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
//       const filters = {
//         type: req.query.type,
//         category: req.query.category,
//         startDate: req.query.startDate,
//         endDate: req.query.endDate,
//         minAmount: req.query.minAmount ? parseFloat(req.query.minAmount as string) : undefined,
//         maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount as string) : undefined,
//         search: req.query.search,
//         tags: req.query.tags
//       };
      
//       const result = await financialService.getRecords(req.user.id, filters, page, limit);
      
//       res.json({
//         success: true,
//         data: result
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: error.message
//       });
//     }
//   }
  
//   async getRecordById(req: AuthRequest, res: Response) {
//     try {
//       const record = await financialService.getRecordById(req.params.id, req.user.id);
      
//       if (!record) {
//         return res.status(404).json({
//           success: false,
//           error: 'Record not found'
//         });
//       }
      
//       res.json({
//         success: true,
//         data: record
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: error.message
//       });
//     }
//   }
  
//   async updateRecord(req: AuthRequest, res: Response) {
//     try {
//       const record = await financialService.updateRecord(req.params.id, req.body, req.user.id);
      
//       if (!record) {
//         return res.status(404).json({
//           success: false,
//           error: 'Record not found'
//         });
//       }
      
//       res.json({
//         success: true,
//         data: record
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: error.message
//       });
//     }
//   }
  
//   async deleteRecord(req: AuthRequest, res: Response) {
//     try {
//       const deleted = await financialService.deleteRecord(req.params.id, req.user.id);
      
//       if (!deleted) {
//         return res.status(404).json({
//           success: false,
//           error: 'Record not found'
//         });
//       }
      
//       res.json({
//         success: true,
//         message: 'Record deleted successfully'
//       });
//     } catch (error: any) {
//       res.status(400).json({
//         success: false,
//         error: error.message
//       });
//     }
//   }
// }

import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { FinancialService } from '../services/financialService';
import { UserRole } from '../models/User';
import { sendSuccess, sendError } from '../utils/helper';
import logger from '../config/logger';

const financialService = new FinancialService();

export class FinancialController {
  async createRecord(req: AuthRequest, res: Response) {
    try {
      let recordData: any = {
        ...req.body,
        createdBy: req.user.id // Track who created the record
      };
      
      // Check if user is admin and trying to create record for another user
      if (req.user.role === UserRole.ADMIN && req.body.userId) {
        // Admin creating record for specific user
        recordData.userId = req.body.userId;
        logger.info(`Admin ${req.user.id} creating record for user ${req.body.userId}`);
      } else if (req.user.role === UserRole.ANALYST && req.body.userId) {
        // Analysts cannot create records for other users
        return sendError(res, 403, 'Analysts cannot create records for other users');
      } else {
        // User creating record for themselves
        recordData.userId = req.user.id;
      }
      
      const record = await financialService.createRecord(recordData, req.user.id);
      
      sendSuccess(res, 201, record, 'Financial record created successfully');
    } catch (error: any) {
      logger.error('Create record error:', error);
      sendError(res, 400, error.message);
    }
  }
  
  async getRecords(req: AuthRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      
      let userId = req.user.id;
      
      // Admin can view all users' records or filter by specific user
      if (req.user.role === UserRole.ADMIN && req.query.userId) {
        userId = req.query.userId as string;
      } else if (req.user.role === UserRole.ANALYST && req.query.userId) {
        // Analysts can only view their own records or records they're assigned to
        return sendError(res, 403, 'Analysts can only view their own records');
      }
      
      const filters = {
        type: req.query.type as string,
        category: req.query.category as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        minAmount: req.query.minAmount ? parseFloat(req.query.minAmount as string) : undefined,
        maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount as string) : undefined,
        search: req.query.search as string,
        tags: req.query.tags as string
      };
      
      const result = await financialService.getRecords(userId, filters, page, limit);
      
      sendSuccess(res, 200, result);
    } catch (error: any) {
      sendError(res, 400, error.message);
    }
  }
  
  async getRecordById(req: AuthRequest, res: Response) {
    try {
      let record;
      
      if (req.user.role === UserRole.ADMIN) {
        // Admin can view any record by ID
        record = await financialService.getRecordByIdAdmin(req.params.id);
      } else {
        // Regular users can only view their own records
        record = await financialService.getRecordById(req.params.id, req.user.id);
      }
      
      if (!record) {
        return sendError(res, 404, 'Record not found');
      }
      
      sendSuccess(res, 200, record);
    } catch (error: any) {
      sendError(res, 400, error.message);
    }
  }
  
  async updateRecord(req: AuthRequest, res: Response) {
    try {
      let record;
      
      if (req.user.role === UserRole.ADMIN) {
        // Admin can update any record
        record = await financialService.updateRecordAdmin(req.params.id, req.body, req.user.id);
      } else {
        // Regular users can only update their own records
        record = await financialService.updateRecord(req.params.id, req.body, req.user.id);
      }
      
      if (!record) {
        return sendError(res, 404, 'Record not found');
      }
      
      sendSuccess(res, 200, record, 'Financial record updated successfully');
    } catch (error: any) {
      sendError(res, 400, error.message);
    }
  }
  
  async deleteRecord(req: AuthRequest, res: Response) {
    try {
      let deleted;
      
      if (req.user.role === UserRole.ADMIN) {
        // Admin can delete any record
        deleted = await financialService.deleteRecordAdmin(req.params.id, req.user.id);
      } else {
        // Regular users can only delete their own records
        deleted = await financialService.deleteRecord(req.params.id, req.user.id);
      }
      
      if (!deleted) {
        return sendError(res, 404, 'Record not found');
      }
      
      sendSuccess(res, 200, null, 'Financial record deleted successfully');
    } catch (error: any) {
      sendError(res, 400, error.message);
    }
  }
}