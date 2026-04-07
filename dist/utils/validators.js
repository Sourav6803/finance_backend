"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commonValidations = exports.dashboardValidation = exports.authValidation = exports.financialValidation = exports.userValidation = exports.validate = exports.validateDate = exports.validateAmount = exports.validateEmail = void 0;
const express_validator_1 = require("express-validator");
// Custom validation rules
const validateEmail = (email) => {
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return emailRegex.test(email);
};
exports.validateEmail = validateEmail;
const validateAmount = (amount) => {
    return amount > 0 && amount <= 999999999.99;
};
exports.validateAmount = validateAmount;
const validateDate = (date) => {
    const parsedDate = new Date(date);
    return !isNaN(parsedDate.getTime());
};
exports.validateDate = validateDate;
// Validation middleware wrapper
const validate = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation => validation.run(req)));
        const errors = (0, express_validator_1.validationResult)(req);
        if (errors.isEmpty()) {
            return next();
        }
        res.status(400).json({
            success: false,
            errors: errors.array()
        });
    };
};
exports.validate = validate;
// Common validation schemas
exports.userValidation = {
    create: [
        (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
        (0, express_validator_1.body)('password').isLength({ min: 6 }),
        (0, express_validator_1.body)('firstName').notEmpty().trim(),
        (0, express_validator_1.body)('lastName').notEmpty().trim()
    ],
    update: [
        (0, express_validator_1.body)('email').optional().isEmail().normalizeEmail(),
        (0, express_validator_1.body)('firstName').optional().trim(),
        (0, express_validator_1.body)('lastName').optional().trim()
    ]
};
exports.financialValidation = {
    create: [
        (0, express_validator_1.body)('amount').isFloat({ min: 0.01 }),
        (0, express_validator_1.body)('type').isIn(['income', 'expense']),
        (0, express_validator_1.body)('category').notEmpty(),
        (0, express_validator_1.body)('description').notEmpty().isLength({ max: 200 }), // Fixed: Use isLength instead of maxLength
        (0, express_validator_1.body)('date').optional().isISO8601()
    ],
    update: [
        (0, express_validator_1.body)('amount').optional().isFloat({ min: 0.01 }),
        (0, express_validator_1.body)('type').optional().isIn(['income', 'expense']),
        (0, express_validator_1.body)('description').optional().isLength({ max: 200 }) // Fixed: Use isLength instead of maxLength
    ]
};
// Additional validation schemas
exports.authValidation = {
    login: [
        (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
        (0, express_validator_1.body)('password').notEmpty()
    ],
    register: [
        (0, express_validator_1.body)('email').isEmail().normalizeEmail(),
        (0, express_validator_1.body)('password').isLength({ min: 6 }),
        (0, express_validator_1.body)('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Password confirmation does not match password');
            }
            return true;
        }),
        (0, express_validator_1.body)('firstName').notEmpty().trim(),
        (0, express_validator_1.body)('lastName').notEmpty().trim()
    ],
    changePassword: [
        (0, express_validator_1.body)('currentPassword').notEmpty(),
        (0, express_validator_1.body)('newPassword').isLength({ min: 6 })
    ],
    forgotPassword: [
        (0, express_validator_1.body)('email').isEmail().normalizeEmail()
    ],
    resetPassword: [
        (0, express_validator_1.body)('token').notEmpty(),
        (0, express_validator_1.body)('newPassword').isLength({ min: 6 })
    ]
};
exports.dashboardValidation = {
    getSummary: [
        (0, express_validator_1.body)('period').optional().isIn(['week', 'month', 'quarter', 'year'])
    ],
    getTrends: [
        (0, express_validator_1.body)('months').optional().isInt({ min: 1, max: 12 })
    ],
    exportData: [
        (0, express_validator_1.body)('format').optional().isIn(['csv', 'json', 'pdf']),
        (0, express_validator_1.body)('startDate').optional().isISO8601(),
        (0, express_validator_1.body)('endDate').optional().isISO8601()
    ]
};
// Common validation helpers
exports.commonValidations = {
    mongoId: (field = 'id') => {
        return (0, express_validator_1.body)(field).isMongoId().withMessage(`Invalid ${field} format`);
    },
    pagination: () => {
        return [
            (0, express_validator_1.body)('page').optional().isInt({ min: 1 }).toInt(),
            (0, express_validator_1.body)('limit').optional().isInt({ min: 1, max: 100 }).toInt()
        ];
    },
    dateRange: () => {
        return [
            (0, express_validator_1.body)('startDate').optional().isISO8601(),
            (0, express_validator_1.body)('endDate').optional().isISO8601().custom((endDate, { req }) => {
                if (req.body.startDate && endDate && new Date(endDate) < new Date(req.body.startDate)) {
                    throw new Error('End date must be after start date');
                }
                return true;
            })
        ];
    }
};
//# sourceMappingURL=validators.js.map