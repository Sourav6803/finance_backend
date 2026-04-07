"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardValidations = exports.authValidations = exports.financialValidations = exports.userValidations = exports.handleValidationErrors = void 0;
const express_validator_1 = require("express-validator");
const helper_1 = require("../utils/helper");
// Validation result handler
const handleValidationErrors = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        return (0, helper_1.sendError)(res, 400, 'Validation Error', errors.array());
    }
    next();
};
exports.handleValidationErrors = handleValidationErrors;
// User validation rules
exports.userValidations = {
    createUser: [
        (0, express_validator_1.body)('email')
            .isEmail()
            .withMessage('Valid email is required')
            .normalizeEmail(),
        (0, express_validator_1.body)('password')
            .isLength({ min: 6 })
            .withMessage('Password must be at least 6 characters'),
        (0, express_validator_1.body)('firstName')
            .notEmpty()
            .withMessage('First name is required')
            .trim(),
        (0, express_validator_1.body)('lastName')
            .notEmpty()
            .withMessage('Last name is required')
            .trim(),
        (0, express_validator_1.body)('role')
            .optional()
            .isIn(['viewer', 'analyst', 'admin'])
            .withMessage('Role must be viewer, analyst, or admin'),
        exports.handleValidationErrors
    ],
    updateUser: [
        (0, express_validator_1.param)('id')
            .isMongoId()
            .withMessage('Invalid user ID'),
        (0, express_validator_1.body)('email')
            .optional()
            .isEmail()
            .withMessage('Valid email is required')
            .normalizeEmail(),
        (0, express_validator_1.body)('firstName')
            .optional()
            .trim(),
        (0, express_validator_1.body)('lastName')
            .optional()
            .trim(),
        (0, express_validator_1.body)('role')
            .optional()
            .isIn(['viewer', 'analyst', 'admin'])
            .withMessage('Role must be viewer, analyst, or admin'),
        (0, express_validator_1.body)('status')
            .optional()
            .isIn(['active', 'inactive', 'suspended'])
            .withMessage('Status must be active, inactive, or suspended'),
        exports.handleValidationErrors
    ],
    getUsers: [
        (0, express_validator_1.query)('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),
        (0, express_validator_1.query)('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100'),
        (0, express_validator_1.query)('role')
            .optional()
            .isIn(['viewer', 'analyst', 'admin'])
            .withMessage('Invalid role filter'),
        (0, express_validator_1.query)('status')
            .optional()
            .isIn(['active', 'inactive', 'suspended'])
            .withMessage('Invalid status filter'),
        exports.handleValidationErrors
    ],
    userId: [
        (0, express_validator_1.param)('id')
            .isMongoId()
            .withMessage('Invalid user ID'),
        exports.handleValidationErrors
    ]
};
// Financial record validations
exports.financialValidations = {
    createRecord: [
        (0, express_validator_1.body)('amount')
            .isFloat({ min: 0.01 })
            .withMessage('Amount must be greater than 0'),
        (0, express_validator_1.body)('type')
            .isIn(['income', 'expense'])
            .withMessage('Type must be income or expense'),
        (0, express_validator_1.body)('category')
            .notEmpty()
            .withMessage('Category is required'),
        (0, express_validator_1.body)('description')
            .notEmpty()
            .withMessage('Description is required')
            .isLength({ max: 200 })
            .withMessage('Description cannot exceed 200 characters'),
        (0, express_validator_1.body)('date')
            .optional()
            .isISO8601()
            .withMessage('Invalid date format'),
        (0, express_validator_1.body)('notes')
            .optional()
            .isLength({ max: 500 })
            .withMessage('Notes cannot exceed 500 characters'),
        (0, express_validator_1.body)('tags')
            .optional()
            .isArray()
            .withMessage('Tags must be an array'),
        exports.handleValidationErrors
    ],
    updateRecord: [
        (0, express_validator_1.param)('id')
            .isMongoId()
            .withMessage('Invalid record ID'),
        (0, express_validator_1.body)('amount')
            .optional()
            .isFloat({ min: 0.01 })
            .withMessage('Amount must be greater than 0'),
        (0, express_validator_1.body)('type')
            .optional()
            .isIn(['income', 'expense'])
            .withMessage('Type must be income or expense'),
        (0, express_validator_1.body)('category')
            .optional()
            .notEmpty()
            .withMessage('Category cannot be empty'),
        (0, express_validator_1.body)('description')
            .optional()
            .isLength({ max: 200 })
            .withMessage('Description cannot exceed 200 characters'),
        (0, express_validator_1.body)('date')
            .optional()
            .isISO8601()
            .withMessage('Invalid date format'),
        exports.handleValidationErrors
    ],
    getRecords: [
        (0, express_validator_1.query)('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),
        (0, express_validator_1.query)('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100'),
        (0, express_validator_1.query)('type')
            .optional()
            .isIn(['income', 'expense'])
            .withMessage('Type must be income or expense'),
        (0, express_validator_1.query)('category')
            .optional()
            .isString(),
        (0, express_validator_1.query)('startDate')
            .optional()
            .isISO8601()
            .withMessage('Invalid start date format'),
        (0, express_validator_1.query)('endDate')
            .optional()
            .isISO8601()
            .withMessage('Invalid end date format'),
        (0, express_validator_1.query)('minAmount')
            .optional()
            .isFloat({ min: 0 })
            .withMessage('Minimum amount must be a positive number'),
        (0, express_validator_1.query)('maxAmount')
            .optional()
            .isFloat({ min: 0 })
            .withMessage('Maximum amount must be a positive number'),
        exports.handleValidationErrors
    ],
    recordId: [
        (0, express_validator_1.param)('id')
            .isMongoId()
            .withMessage('Invalid record ID'),
        exports.handleValidationErrors
    ]
};
// Auth validations
exports.authValidations = {
    login: [
        (0, express_validator_1.body)('email')
            .isEmail()
            .withMessage('Valid email is required')
            .normalizeEmail(),
        (0, express_validator_1.body)('password')
            .notEmpty()
            .withMessage('Password is required'),
        exports.handleValidationErrors
    ],
    refreshToken: [
        (0, express_validator_1.body)('refreshToken')
            .notEmpty()
            .withMessage('Refresh token is required'),
        exports.handleValidationErrors
    ],
    changePassword: [
        (0, express_validator_1.body)('currentPassword')
            .notEmpty()
            .withMessage('Current password is required'),
        (0, express_validator_1.body)('newPassword')
            .isLength({ min: 6 })
            .withMessage('New password must be at least 6 characters'),
        exports.handleValidationErrors
    ],
    forgotPassword: [
        (0, express_validator_1.body)('email')
            .isEmail()
            .withMessage('Valid email is required')
            .normalizeEmail(),
        exports.handleValidationErrors
    ],
    resetPassword: [
        (0, express_validator_1.body)('token')
            .notEmpty()
            .withMessage('Reset token is required'),
        (0, express_validator_1.body)('newPassword')
            .isLength({ min: 6 })
            .withMessage('New password must be at least 6 characters'),
        exports.handleValidationErrors
    ]
};
// Dashboard validations
exports.dashboardValidations = {
    getSummary: [
        (0, express_validator_1.query)('period')
            .optional()
            .isIn(['week', 'month', 'quarter', 'year'])
            .withMessage('Period must be week, month, quarter, or year'),
        exports.handleValidationErrors
    ],
    getTrends: [
        (0, express_validator_1.query)('months')
            .optional()
            .isInt({ min: 1, max: 12 })
            .withMessage('Months must be between 1 and 12'),
        exports.handleValidationErrors
    ],
    exportData: [
        (0, express_validator_1.query)('format')
            .optional()
            .isIn(['csv', 'json', 'pdf'])
            .withMessage('Format must be csv, json, or pdf'),
        (0, express_validator_1.query)('startDate')
            .optional()
            .isISO8601()
            .withMessage('Invalid start date format'),
        (0, express_validator_1.query)('endDate')
            .optional()
            .isISO8601()
            .withMessage('Invalid end date format'),
        exports.handleValidationErrors
    ]
};
//# sourceMappingURL=validationMiddleware.js.map