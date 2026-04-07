"use strict";
// import { Router } from 'express';
// import { FinancialController } from '../controllers/financialController';
// import { authenticate } from '../middlewares/auth';
// import { requireRole } from '../middlewares/roleCheck';
// import { UserRole } from '../models/User';
// import { cacheMiddleware } from '../middlewares/cache';
// import { financialValidations } from '../middlewares/validationMiddleware';
Object.defineProperty(exports, "__esModule", { value: true });
// const router = Router();
// const financialController = new FinancialController();
// // All routes require authentication
// router.use(authenticate);
// // Create record (Admin and Analyst only)
// router.post('/',
//   requireRole([UserRole.ADMIN, UserRole.ANALYST]),
//   financialValidations.createRecord,
//   financialController.createRecord
// );
// // Get records (All authenticated users)
// router.get('/',
//   cacheMiddleware(300),
//   financialValidations.getRecords,
//   financialController.getRecords
// );
// // Get single record
// router.get('/:id',
//   cacheMiddleware(60),
//   financialValidations.recordId,
//   financialController.getRecordById
// );
// // Update record (Admin and Analyst only)
// router.put('/:id',
//   requireRole([UserRole.ADMIN, UserRole.ANALYST]),
//   financialValidations.updateRecord,
//   financialController.updateRecord
// );
// // Delete record (Admin and Analyst only)
// router.delete('/:id',
//   requireRole([UserRole.ADMIN, UserRole.ANALYST]),
//   financialValidations.recordId,
//   financialController.deleteRecord
// );
// export default router;
const express_1 = require("express");
const financialController_1 = require("../controllers/financialController");
const auth_1 = require("../middlewares/auth");
const roleCheck_1 = require("../middlewares/roleCheck");
const User_1 = require("../models/User");
const validationMiddleware_1 = require("../middlewares/validationMiddleware");
const cache_1 = require("../middlewares/cache");
const router = (0, express_1.Router)();
const financialController = new financialController_1.FinancialController();
// All routes require authentication
router.use(auth_1.authenticate);
/**
 * @swagger
 * /financial:
 *   post:
 *     summary: Create a new financial record
 *     description: Create a new income or expense record (Admin and Analyst only)
 *     tags: [Financial Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateFinancialRecordRequest'
 *           examples:
 *             expense:
 *               summary: Expense Example
 *               value:
 *                 amount: 1500.00
 *                 type: expense
 *                 category: rent
 *                 date: 2024-01-15
 *                 description: January Rent Payment
 *                 notes: Paid to landlord
 *                 tags: ["housing", "monthly"]
 *             income:
 *               summary: Income Example
 *               value:
 *                 amount: 5000.00
 *                 type: income
 *                 category: salary
 *                 date: 2024-01-31
 *                 description: January Salary
 *                 notes: Monthly salary
 *                 tags: ["salary", "monthly"]
 *     responses:
 *       201:
 *         description: Financial record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/FinancialRecord'
 *                 message:
 *                   type: string
 *                   example: Financial record created successfully
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions (Viewer cannot create)
 *       429:
 *         description: Too many requests
 */
router.post('/', (0, roleCheck_1.requireRole)([User_1.UserRole.ADMIN, User_1.UserRole.ANALYST]), validationMiddleware_1.financialValidations.createRecord, financialController.createRecord);
/**
 * @swagger
 * /financial:
 *   get:
 *     summary: Get all financial records
 *     description: Get paginated list of financial records with filters (All authenticated users)
 *     tags: [Financial Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Items per page
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *         description: Filter by transaction type
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by start date (YYYY-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by end date (YYYY-MM-DD)
 *       - in: query
 *         name: minAmount
 *         schema:
 *           type: number
 *           minimum: 0
 *         description: Minimum amount filter
 *       - in: query
 *         name: maxAmount
 *         schema:
 *           type: number
 *           minimum: 0
 *         description: Maximum amount filter
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in description and notes
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *         description: Filter by tags (comma-separated)
 *     responses:
 *       200:
 *         description: List of financial records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     records:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/FinancialRecord'
 *                     pagination:
 *                       $ref: '#/components/schemas/PaginationResponse'
 *       401:
 *         description: Unauthorized
 *       429:
 *         description: Too many requests
 */
router.get('/', (0, cache_1.cacheMiddleware)(300), validationMiddleware_1.financialValidations.getRecords, financialController.getRecords);
/**
 * @swagger
 * /financial/{id}:
 *   get:
 *     summary: Get financial record by ID
 *     description: Get a single financial record by its ID (All authenticated users)
 *     tags: [Financial Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Financial record ID
 *     responses:
 *       200:
 *         description: Financial record found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/FinancialRecord'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Record not found
 *       429:
 *         description: Too many requests
 */
router.get('/:id', (0, cache_1.cacheMiddleware)(60), validationMiddleware_1.financialValidations.recordId, financialController.getRecordById);
/**
 * @swagger
 * /financial/{id}:
 *   put:
 *     summary: Update financial record
 *     description: Update an existing financial record (Admin and Analyst only)
 *     tags: [Financial Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Financial record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateFinancialRecordRequest'
 *           examples:
 *             updateAmount:
 *               summary: Update Amount
 *               value:
 *                 amount: 1600.00
 *             updateDescription:
 *               summary: Update Description
 *               value:
 *                 description: Updated rent payment description
 *     responses:
 *       200:
 *         description: Financial record updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/FinancialRecord'
 *                 message:
 *                   type: string
 *                   example: Financial record updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Record not found
 *       429:
 *         description: Too many requests
 */
router.put('/:id', (0, roleCheck_1.requireRole)([User_1.UserRole.ADMIN, User_1.UserRole.ANALYST]), validationMiddleware_1.financialValidations.updateRecord, financialController.updateRecord);
/**
 * @swagger
 * /financial/{id}:
 *   delete:
 *     summary: Delete financial record
 *     description: Delete a financial record (Admin and Analyst only)
 *     tags: [Financial Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Financial record ID
 *     responses:
 *       200:
 *         description: Financial record deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Financial record deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: Record not found
 *       429:
 *         description: Too many requests
 */
router.delete('/:id', (0, roleCheck_1.requireRole)([User_1.UserRole.ADMIN, User_1.UserRole.ANALYST]), validationMiddleware_1.financialValidations.recordId, financialController.deleteRecord);
exports.default = router;
//# sourceMappingURL=financialRoutes.js.map