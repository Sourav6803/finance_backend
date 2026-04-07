"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middlewares/auth");
const cache_1 = require("../middlewares/cache");
const validationMiddleware_1 = require("../middlewares/validationMiddleware");
const dashboardController_1 = require("../controllers/dashboardController");
const router = (0, express_1.Router)();
const dashboardController = new dashboardController_1.DashboardController();
// All dashboard routes require authentication
router.use(auth_1.authenticate);
/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get dashboard summary
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [week, month, quarter, year]
 *         description: Time period for summary
 *     responses:
 *       200:
 *         description: Dashboard summary data
 */
router.get('/summary', (0, cache_1.cacheMiddleware)(300), validationMiddleware_1.dashboardValidations.getSummary, dashboardController.getSummary);
/**
 * @swagger
 * /dashboard/trends:
 *   get:
 *     summary: Get spending trends
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: months
 *         schema:
 *           type: integer
 *           default: 6
 *         description: Number of months to analyze
 *     responses:
 *       200:
 *         description: Trend data
 */
router.get('/trends', (0, cache_1.cacheMiddleware)(600), validationMiddleware_1.dashboardValidations.getTrends, dashboardController.getTrends);
/**
 * @swagger
 * /dashboard/category-breakdown:
 *   get:
 *     summary: Get category breakdown
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           default: month
 *         description: Time period
 *     responses:
 *       200:
 *         description: Category breakdown
 */
router.get('/category-breakdown', (0, cache_1.cacheMiddleware)(300), validationMiddleware_1.dashboardValidations.getSummary, // Reusing getSummary validation as it has the same period parameter
dashboardController.getCategoryBreakdown);
/**
 * @swagger
 * /dashboard/recent-activity:
 *   get:
 *     summary: Get recent activity
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of recent activities
 *     responses:
 *       200:
 *         description: Recent activities
 */
router.get('/recent-activity', (0, cache_1.cacheMiddleware)(60), dashboardController.getRecentActivity);
/**
 * @swagger
 * /dashboard/insights:
 *   get:
 *     summary: Get AI-powered insights
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Financial insights
 */
router.get('/insights', (0, cache_1.cacheMiddleware)(600), dashboardController.getInsights);
/**
 * @swagger
 * /dashboard/export:
 *   get:
 *     summary: Export financial data
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [csv, json, pdf]
 *           default: csv
 *         description: Export format
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for export
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for export
 *     responses:
 *       200:
 *         description: Exported file
 */
router.get('/export', validationMiddleware_1.dashboardValidations.exportData, dashboardController.exportData);
exports.default = router;
//# sourceMappingURL=dashboardRoutes.js.map