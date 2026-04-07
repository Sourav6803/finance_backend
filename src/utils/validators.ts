import { body, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

// Custom validation rules
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
};

export const validateAmount = (amount: number): boolean => {
  return amount > 0 && amount <= 999999999.99;
};

export const validateDate = (date: string): boolean => {
  const parsedDate = new Date(date);
  return !isNaN(parsedDate.getTime());
};

// Validation middleware wrapper
export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map(validation => validation.run(req)));
    
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }
    
    res.status(400).json({
      success: false,
      errors: errors.array()
    });
  };
};

// Common validation schemas
export const userValidation = {
  create: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim()
  ],
  update: [
    body('email').optional().isEmail().normalizeEmail(),
    body('firstName').optional().trim(),
    body('lastName').optional().trim()
  ]
};

export const financialValidation = {
  create: [
    body('amount').isFloat({ min: 0.01 }),
    body('type').isIn(['income', 'expense']),
    body('category').notEmpty(),
    body('description').notEmpty().isLength({ max: 200 }), // Fixed: Use isLength instead of maxLength
    body('date').optional().isISO8601()
  ],
  update: [
    body('amount').optional().isFloat({ min: 0.01 }),
    body('type').optional().isIn(['income', 'expense']),
    body('description').optional().isLength({ max: 200 }) // Fixed: Use isLength instead of maxLength
  ]
};

// Additional validation schemas
export const authValidation = {
  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  register: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Password confirmation does not match password');
      }
      return true;
    }),
    body('firstName').notEmpty().trim(),
    body('lastName').notEmpty().trim()
  ],
  changePassword: [
    body('currentPassword').notEmpty(),
    body('newPassword').isLength({ min: 6 })
  ],
  forgotPassword: [
    body('email').isEmail().normalizeEmail()
  ],
  resetPassword: [
    body('token').notEmpty(),
    body('newPassword').isLength({ min: 6 })
  ]
};

export const dashboardValidation = {
  getSummary: [
    body('period').optional().isIn(['week', 'month', 'quarter', 'year'])
  ],
  getTrends: [
    body('months').optional().isInt({ min: 1, max: 12 })
  ],
  exportData: [
    body('format').optional().isIn(['csv', 'json', 'pdf']),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601()
  ]
};

// Common validation helpers
export const commonValidations = {
  mongoId: (field: string = 'id') => {
    return body(field).isMongoId().withMessage(`Invalid ${field} format`);
  },
  
  pagination: () => {
    return [
      body('page').optional().isInt({ min: 1 }).toInt(),
      body('limit').optional().isInt({ min: 1, max: 100 }).toInt()
    ];
  },
  
  dateRange: () => {
    return [
      body('startDate').optional().isISO8601(),
      body('endDate').optional().isISO8601().custom((endDate, { req }) => {
        if (req.body.startDate && endDate && new Date(endDate) < new Date(req.body.startDate)) {
          throw new Error('End date must be after start date');
        }
        return true;
      })
    ];
  }
};