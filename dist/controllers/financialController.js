"use strict";
// import { Response } from 'express';
// import { AuthRequest } from '../middlewares/auth';
// import { FinancialService } from '../services/financialService';
// import { validationResult } from 'express-validator';
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinancialController = void 0;
const financialService_1 = require("../services/financialService");
const User_1 = require("../models/User");
const helper_1 = require("../utils/helper");
const logger_1 = __importDefault(require("../config/logger"));
const financialService = new financialService_1.FinancialService();
class FinancialController {
    async createRecord(req, res) {
        try {
            let recordData = {
                ...req.body,
                createdBy: req.user.id // Track who created the record
            };
            // Check if user is admin and trying to create record for another user
            if (req.user.role === User_1.UserRole.ADMIN && req.body.userId) {
                // Admin creating record for specific user
                recordData.userId = req.body.userId;
                logger_1.default.info(`Admin ${req.user.id} creating record for user ${req.body.userId}`);
            }
            else if (req.user.role === User_1.UserRole.ANALYST && req.body.userId) {
                // Analysts cannot create records for other users
                return (0, helper_1.sendError)(res, 403, 'Analysts cannot create records for other users');
            }
            else {
                // User creating record for themselves
                recordData.userId = req.user.id;
            }
            const record = await financialService.createRecord(recordData, req.user.id);
            (0, helper_1.sendSuccess)(res, 201, record, 'Financial record created successfully');
        }
        catch (error) {
            logger_1.default.error('Create record error:', error);
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    async getRecords(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = Math.min(parseInt(req.query.limit) || 50, 100);
            let userId = req.user.id;
            // Admin can view all users' records or filter by specific user
            if (req.user.role === User_1.UserRole.ADMIN && req.query.userId) {
                userId = req.query.userId;
            }
            else if (req.user.role === User_1.UserRole.ANALYST && req.query.userId) {
                // Analysts can only view their own records or records they're assigned to
                return (0, helper_1.sendError)(res, 403, 'Analysts can only view their own records');
            }
            const filters = {
                type: req.query.type,
                category: req.query.category,
                startDate: req.query.startDate,
                endDate: req.query.endDate,
                minAmount: req.query.minAmount ? parseFloat(req.query.minAmount) : undefined,
                maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount) : undefined,
                search: req.query.search,
                tags: req.query.tags
            };
            const result = await financialService.getRecords(userId, filters, page, limit);
            (0, helper_1.sendSuccess)(res, 200, result);
        }
        catch (error) {
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    async getRecordById(req, res) {
        try {
            let record;
            if (req.user.role === User_1.UserRole.ADMIN) {
                // Admin can view any record by ID
                record = await financialService.getRecordByIdAdmin(req.params.id);
            }
            else {
                // Regular users can only view their own records
                record = await financialService.getRecordById(req.params.id, req.user.id);
            }
            if (!record) {
                return (0, helper_1.sendError)(res, 404, 'Record not found');
            }
            (0, helper_1.sendSuccess)(res, 200, record);
        }
        catch (error) {
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    async updateRecord(req, res) {
        try {
            let record;
            if (req.user.role === User_1.UserRole.ADMIN) {
                // Admin can update any record
                record = await financialService.updateRecordAdmin(req.params.id, req.body, req.user.id);
            }
            else {
                // Regular users can only update their own records
                record = await financialService.updateRecord(req.params.id, req.body, req.user.id);
            }
            if (!record) {
                return (0, helper_1.sendError)(res, 404, 'Record not found');
            }
            (0, helper_1.sendSuccess)(res, 200, record, 'Financial record updated successfully');
        }
        catch (error) {
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
    async deleteRecord(req, res) {
        try {
            let deleted;
            if (req.user.role === User_1.UserRole.ADMIN) {
                // Admin can delete any record
                deleted = await financialService.deleteRecordAdmin(req.params.id, req.user.id);
            }
            else {
                // Regular users can only delete their own records
                deleted = await financialService.deleteRecord(req.params.id, req.user.id);
            }
            if (!deleted) {
                return (0, helper_1.sendError)(res, 404, 'Record not found');
            }
            (0, helper_1.sendSuccess)(res, 200, null, 'Financial record deleted successfully');
        }
        catch (error) {
            (0, helper_1.sendError)(res, 400, error.message);
        }
    }
}
exports.FinancialController = FinancialController;
//# sourceMappingURL=financialController.js.map