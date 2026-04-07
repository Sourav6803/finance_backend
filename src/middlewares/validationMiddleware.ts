import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult, ValidationChain } from 'express-validator';
import { sendError } from '../utils/helper';

// Validation result handler
export const handleValidationErrors = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, 400, 'Validation Error', errors.array());
  }
  next();
};

// User validation rules
export const userValidations = {
  createUser: [
    body('email')
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('firstName')
      .notEmpty()
      .withMessage('First name is required')
      .trim(),
    body('lastName')
      .notEmpty()
      .withMessage('Last name is required')
      .trim(),
    body('role')
      .optional()
      .isIn(['viewer', 'analyst', 'admin'])
      .withMessage('Role must be viewer, analyst, or admin'),
    handleValidationErrors
  ],

  updateUser: [
    param('id')
      .isMongoId()
      .withMessage('Invalid user ID'),
    body('email')
      .optional()
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('firstName')
      .optional()
      .trim(),
    body('lastName')
      .optional()
      .trim(),
    body('role')
      .optional()
      .isIn(['viewer', 'analyst', 'admin'])
      .withMessage('Role must be viewer, analyst, or admin'),
    body('status')
      .optional()
      .isIn(['active', 'inactive', 'suspended'])
      .withMessage('Status must be active, inactive, or suspended'),
    handleValidationErrors
  ],

  getUsers: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('role')
      .optional()
      .isIn(['viewer', 'analyst', 'admin'])
      .withMessage('Invalid role filter'),
    query('status')
      .optional()
      .isIn(['active', 'inactive', 'suspended'])
      .withMessage('Invalid status filter'),
    handleValidationErrors
  ],

  userId: [
    param('id')
      .isMongoId()
      .withMessage('Invalid user ID'),
    handleValidationErrors
  ]
};

// Financial record validations
export const financialValidations = {
  createRecord: [
    body('amount')
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('type')
      .isIn(['income', 'expense'])
      .withMessage('Type must be income or expense'),
    body('category')
      .notEmpty()
      .withMessage('Category is required'),
    body('description')
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 characters'),
    body('date')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format'),
    body('notes')
      .optional()
      .isLength({ max: 500 })
      .withMessage('Notes cannot exceed 500 characters'),
    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be an array'),
    handleValidationErrors
  ],

  updateRecord: [
    param('id')
      .isMongoId()
      .withMessage('Invalid record ID'),
    body('amount')
      .optional()
      .isFloat({ min: 0.01 })
      .withMessage('Amount must be greater than 0'),
    body('type')
      .optional()
      .isIn(['income', 'expense'])
      .withMessage('Type must be income or expense'),
    body('category')
      .optional()
      .notEmpty()
      .withMessage('Category cannot be empty'),
    body('description')
      .optional()
      .isLength({ max: 200 })
      .withMessage('Description cannot exceed 200 characters'),
    body('date')
      .optional()
      .isISO8601()
      .withMessage('Invalid date format'),
    handleValidationErrors
  ],

  getRecords: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('type')
      .optional()
      .isIn(['income', 'expense'])
      .withMessage('Type must be income or expense'),
    query('category')
      .optional()
      .isString(),
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid start date format'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid end date format'),
    query('minAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Minimum amount must be a positive number'),
    query('maxAmount')
      .optional()
      .isFloat({ min: 0 })
      .withMessage('Maximum amount must be a positive number'),
    handleValidationErrors
  ],

  recordId: [
    param('id')
      .isMongoId()
      .withMessage('Invalid record ID'),
    handleValidationErrors
  ]
};

// Auth validations
export const authValidations = {
  login: [
    body('email')
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required'),
    handleValidationErrors
  ],

  refreshToken: [
    body('refreshToken')
      .notEmpty()
      .withMessage('Refresh token is required'),
    handleValidationErrors
  ],

  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
    handleValidationErrors
  ],

  forgotPassword: [
    body('email')
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    handleValidationErrors
  ],

  resetPassword: [
    body('token')
      .notEmpty()
      .withMessage('Reset token is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters'),
    handleValidationErrors
  ]
};

// Dashboard validations
export const dashboardValidations = {
  getSummary: [
    query('period')
      .optional()
      .isIn(['week', 'month', 'quarter', 'year'])
      .withMessage('Period must be week, month, quarter, or year'),
    handleValidationErrors
  ],

  getTrends: [
    query('months')
      .optional()
      .isInt({ min: 1, max: 12 })
      .withMessage('Months must be between 1 and 12'),
    handleValidationErrors
  ],

  exportData: [
    query('format')
      .optional()
      .isIn(['csv', 'json', 'pdf'])
      .withMessage('Format must be csv, json, or pdf'),
    query('startDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid start date format'),
    query('endDate')
      .optional()
      .isISO8601()
      .withMessage('Invalid end date format'),
    handleValidationErrors
  ]
};