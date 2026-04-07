"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSwagger = exports.specs = void 0;
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Finance Data Processing API',
            version: '1.0.0',
            description: 'Production-grade Finance Data Processing and Access Control Backend API',
            contact: {
                name: 'API Support',
                email: 'support@financeapi.com'
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT'
            }
        },
        servers: [
            {
                url: 'http://localhost:5000/api/v1',
                description: 'Development server'
            },
            {
                url: 'https://api.financeapp.com/api/v1',
                description: 'Production server'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Enter your JWT token here'
                }
            },
            schemas: {
                // User Schemas
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: '507f1f77bcf86cd799439011' },
                        email: { type: 'string', example: 'user@example.com' },
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        role: { type: 'string', enum: ['viewer', 'analyst', 'admin'], example: 'viewer' },
                        status: { type: 'string', enum: ['active', 'inactive', 'suspended'], example: 'active' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                CreateUserRequest: {
                    type: 'object',
                    required: ['email', 'password', 'firstName', 'lastName'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'newuser@example.com' },
                        password: { type: 'string', format: 'password', minLength: 6, example: 'password123' },
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        role: { type: 'string', enum: ['viewer', 'analyst', 'admin'], default: 'viewer' },
                        status: { type: 'string', enum: ['active', 'inactive', 'suspended'], default: 'active' }
                    }
                },
                UpdateUserRequest: {
                    type: 'object',
                    properties: {
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        role: { type: 'string', enum: ['viewer', 'analyst', 'admin'] },
                        status: { type: 'string', enum: ['active', 'inactive', 'suspended'] }
                    }
                },
                // Auth Schemas
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'admin@example.com' },
                        password: { type: 'string', format: 'password', example: 'Admin@123456' }
                    }
                },
                LoginResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'object',
                            properties: {
                                user: { $ref: '#/components/schemas/User' },
                                token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                                refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
                            }
                        },
                        message: { type: 'string', example: 'Login successful' }
                    }
                },
                RefreshTokenRequest: {
                    type: 'object',
                    required: ['refreshToken'],
                    properties: {
                        refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
                    }
                },
                RefreshTokenResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'object',
                            properties: {
                                accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }
                            }
                        },
                        message: { type: 'string', example: 'Token refreshed' }
                    }
                },
                ChangePasswordRequest: {
                    type: 'object',
                    required: ['currentPassword', 'newPassword'],
                    properties: {
                        currentPassword: { type: 'string', format: 'password', example: 'oldPassword123' },
                        newPassword: { type: 'string', format: 'password', minLength: 6, example: 'newPassword123' }
                    }
                },
                ForgotPasswordRequest: {
                    type: 'object',
                    required: ['email'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'user@example.com' }
                    }
                },
                ResetPasswordRequest: {
                    type: 'object',
                    required: ['token', 'newPassword'],
                    properties: {
                        token: { type: 'string', example: 'reset-token-12345' },
                        newPassword: { type: 'string', format: 'password', minLength: 6, example: 'newPassword123' }
                    }
                },
                // Financial Record Schemas
                FinancialRecord: {
                    type: 'object',
                    required: ['amount', 'type', 'category', 'description'],
                    properties: {
                        id: { type: 'string', example: '507f1f77bcf86cd799439011' },
                        amount: { type: 'number', minimum: 0.01, example: 100.50 },
                        type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
                        category: { type: 'string', example: 'food' },
                        date: { type: 'string', format: 'date', example: '2024-01-15' },
                        description: { type: 'string', maxLength: 200, example: 'Grocery shopping' },
                        notes: { type: 'string', maxLength: 500, example: 'Weekly groceries' },
                        tags: { type: 'array', items: { type: 'string' }, example: ['food', 'groceries'] },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                CreateFinancialRecordRequest: {
                    type: 'object',
                    required: ['amount', 'type', 'category', 'description'],
                    properties: {
                        amount: { type: 'number', minimum: 0.01, example: 100.50 },
                        type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
                        category: { type: 'string', example: 'food' },
                        date: { type: 'string', format: 'date', example: '2024-01-15' },
                        description: { type: 'string', maxLength: 200, example: 'Grocery shopping' },
                        notes: { type: 'string', maxLength: 500, example: 'Weekly groceries' },
                        tags: { type: 'array', items: { type: 'string' }, example: ['food', 'groceries'] }
                    }
                },
                UpdateFinancialRecordRequest: {
                    type: 'object',
                    properties: {
                        amount: { type: 'number', minimum: 0.01, example: 100.50 },
                        type: { type: 'string', enum: ['income', 'expense'] },
                        category: { type: 'string', example: 'food' },
                        date: { type: 'string', format: 'date', example: '2024-01-15' },
                        description: { type: 'string', maxLength: 200, example: 'Grocery shopping' },
                        notes: { type: 'string', maxLength: 500, example: 'Weekly groceries' },
                        tags: { type: 'array', items: { type: 'string' }, example: ['food', 'groceries'] }
                    }
                },
                // Dashboard Schemas
                DashboardSummary: {
                    type: 'object',
                    properties: {
                        period: { type: 'string', enum: ['week', 'month', 'quarter', 'year'] },
                        dateRange: {
                            type: 'object',
                            properties: {
                                start: { type: 'string', format: 'date' },
                                end: { type: 'string', format: 'date' }
                            }
                        },
                        totals: {
                            type: 'object',
                            properties: {
                                income: { type: 'number' },
                                expenses: { type: 'number' },
                                netBalance: { type: 'number' },
                                totalTransactions: { type: 'number' },
                                averageTransactionValue: { type: 'number' },
                                savingsRate: { type: 'number' }
                            }
                        },
                        categoryBreakdown: { type: 'object' },
                        recentTransactions: { type: 'array', items: { $ref: '#/components/schemas/FinancialRecord' } },
                        trends: { type: 'array' },
                        insights: { type: 'array' }
                    }
                },
                // Common Responses
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string' },
                        data: { type: 'object' },
                        timestamp: { type: 'string', format: 'date-time' }
                    }
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        error: { type: 'string' },
                        details: { type: 'array', items: { type: 'object' } },
                        timestamp: { type: 'string', format: 'date-time' }
                    }
                },
                PaginationResponse: {
                    type: 'object',
                    properties: {
                        page: { type: 'number' },
                        limit: { type: 'number' },
                        total: { type: 'number' },
                        pages: { type: 'number' }
                    }
                }
            }
        },
        tags: [
            {
                name: 'Authentication',
                description: 'Authentication endpoints - Login, Logout, Password management'
            },
            {
                name: 'Users',
                description: 'User management endpoints (Admin only for user CRUD)'
            },
            {
                name: 'Financial Records',
                description: 'Financial record CRUD operations'
            },
            {
                name: 'Dashboard',
                description: 'Dashboard analytics, trends, and insights'
            }
        ],
        security: [
            {
                bearerAuth: []
            }
        ]
    },
    apis: ['./src/routes/*.ts', './src/controllers/*.ts']
};
exports.specs = (0, swagger_jsdoc_1.default)(options);
const setupSwagger = (app) => {
    // Serve Swagger UI
    app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(exports.specs, {
        explorer: true,
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'Finance API Documentation',
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            filter: true,
            tryItOutEnabled: true,
            syntaxHighlight: {
                activate: true,
                theme: 'agate'
            }
        }
    }));
    // Serve swagger.json endpoint
    app.get('/swagger.json', (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.send(exports.specs);
    });
    // Serve swagger.yaml endpoint
    app.get('/swagger.yaml', (req, res) => {
        res.setHeader('Content-Type', 'text/yaml');
        res.send(require('js-yaml').dump(exports.specs));
    });
    console.log('📚 Swagger documentation available at /api-docs');
};
exports.setupSwagger = setupSwagger;
//# sourceMappingURL=swagger.js.map