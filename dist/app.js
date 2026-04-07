"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const dotenv_1 = __importDefault(require("dotenv"));
const databse_1 = require("./config/databse");
const redis_1 = require("./config/redis");
// import { limiter } from './middlewares/rateLimiter';
const errorHandler_1 = require("./middlewares/errorHandler");
const logger_1 = __importDefault(require("./config/logger"));
const swagger_1 = require("./config/swagger");
// Import routes
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const financialRoutes_1 = __importDefault(require("./routes/financialRoutes"));
const dashboardRoutes_1 = __importDefault(require("./routes/dashboardRoutes"));
const rateLimmiter_1 = require("./middlewares/rateLimmiter");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));
app.use((0, compression_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, express_mongo_sanitize_1.default)());
// Rate limiting
app.use('/api', rateLimmiter_1.limiter);
// Request logging
app.use((req, res, next) => {
    logger_1.default.info(`${req.method} ${req.path} - ${req.ip}`);
    next();
});
// API routes
const apiPrefix = `/api/${process.env.API_VERSION || 'v1'}`;
app.use(`${apiPrefix}/auth`, authRoutes_1.default);
app.use(`${apiPrefix}/users`, userRoutes_1.default);
app.use(`${apiPrefix}/financial`, financialRoutes_1.default);
app.use(`${apiPrefix}/dashboard`, dashboardRoutes_1.default);
// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});
// Setup Swagger documentation
(0, swagger_1.setupSwagger)(app);
// Error handling middleware
app.use(errorHandler_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        await (0, databse_1.connectDatabase)();
        await (0, redis_1.connectRedis)();
        app.listen(PORT, () => {
            logger_1.default.info(`Server running on port ${PORT}`);
            logger_1.default.info(`API Documentation available at http://localhost:${PORT}/api-docs`);
        });
    }
    catch (error) {
        logger_1.default.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
exports.default = app;
//# sourceMappingURL=app.js.map