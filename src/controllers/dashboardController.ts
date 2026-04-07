import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { DashboardService } from '../services/dashboardService';
import logger from '../config/logger';
import { sendResponse } from '../utils/helper';

const dashboardService = new DashboardService();

export class DashboardController {
  async getSummary(req: AuthRequest, res: Response) {
    try {
      const period = (req.query.period as string) || 'month';
      const summary = await dashboardService.getDashboardSummary(req.user.id, period);
      
      sendResponse(res, 200, true, summary);
    } catch (error: any) {
      logger.error('Dashboard summary error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async getTrends(req: AuthRequest, res: Response) {
    try {
      const months = parseInt(req.query.months as string) || 6;
      const trends = await dashboardService.getTrends(req.user.id, months);
      
      sendResponse(res, 200, true, trends);
    } catch (error: any) {
      logger.error('Trends error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async getCategoryBreakdown(req: AuthRequest, res: Response) {
    try {
      const period = (req.query.period as string) || 'month';
      const breakdown = await dashboardService.getCategoryBreakdown(req.user.id, period);
      
      sendResponse(res, 200, true, breakdown);
    } catch (error: any) {
      logger.error('Category breakdown error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async getRecentActivity(req: AuthRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activities = await dashboardService.getRecentActivity(req.user.id, limit);
      
      sendResponse(res, 200, true, activities);
    } catch (error: any) {
      logger.error('Recent activity error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async getInsights(req: AuthRequest, res: Response) {
    try {
      const insights = await dashboardService.getInsights(req.user.id);
      
      sendResponse(res, 200, true, insights);
    } catch (error: any) {
      logger.error('Insights error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
  
  async exportData(req: AuthRequest, res: Response) {
    try {
      const format = (req.query.format as string) || 'csv';
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      
      const exportedData = await dashboardService.exportData(req.user.id, format, startDate, endDate);
      
      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=financial-data.csv');
        return res.send(exportedData);
      }
      
      sendResponse(res, 200, true, exportedData);
    } catch (error: any) {
      logger.error('Export error:', error);
      sendResponse(res, 500, false, null, error.message);
    }
  }
}