"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const dashboardService_1 = require("../services/dashboardService");
const logger_1 = __importDefault(require("../config/logger"));
const helper_1 = require("../utils/helper");
const dashboardService = new dashboardService_1.DashboardService();
class DashboardController {
    async getSummary(req, res) {
        try {
            const period = req.query.period || 'month';
            const summary = await dashboardService.getDashboardSummary(req.user.id, period);
            (0, helper_1.sendResponse)(res, 200, true, summary);
        }
        catch (error) {
            logger_1.default.error('Dashboard summary error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async getTrends(req, res) {
        try {
            const months = parseInt(req.query.months) || 6;
            const trends = await dashboardService.getTrends(req.user.id, months);
            (0, helper_1.sendResponse)(res, 200, true, trends);
        }
        catch (error) {
            logger_1.default.error('Trends error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async getCategoryBreakdown(req, res) {
        try {
            const period = req.query.period || 'month';
            const breakdown = await dashboardService.getCategoryBreakdown(req.user.id, period);
            (0, helper_1.sendResponse)(res, 200, true, breakdown);
        }
        catch (error) {
            logger_1.default.error('Category breakdown error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async getRecentActivity(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const activities = await dashboardService.getRecentActivity(req.user.id, limit);
            (0, helper_1.sendResponse)(res, 200, true, activities);
        }
        catch (error) {
            logger_1.default.error('Recent activity error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async getInsights(req, res) {
        try {
            const insights = await dashboardService.getInsights(req.user.id);
            (0, helper_1.sendResponse)(res, 200, true, insights);
        }
        catch (error) {
            logger_1.default.error('Insights error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
    async exportData(req, res) {
        try {
            const format = req.query.format || 'csv';
            const startDate = req.query.startDate;
            const endDate = req.query.endDate;
            const exportedData = await dashboardService.exportData(req.user.id, format, startDate, endDate);
            if (format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename=financial-data.csv');
                return res.send(exportedData);
            }
            (0, helper_1.sendResponse)(res, 200, true, exportedData);
        }
        catch (error) {
            logger_1.default.error('Export error:', error);
            (0, helper_1.sendResponse)(res, 500, false, null, error.message);
        }
    }
}
exports.DashboardController = DashboardController;
//# sourceMappingURL=dashboardController.js.map