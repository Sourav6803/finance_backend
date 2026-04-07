"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheMiddleware = void 0;
const redis_1 = require("../config/redis");
const logger_1 = __importDefault(require("../config/logger"));
const cacheMiddleware = (duration = 300) => {
    return async (req, res, next) => {
        if (req.method !== 'GET') {
            return next();
        }
        const key = `cache:${req.user?.id || 'anonymous'}:${req.originalUrl}`;
        try {
            const cachedData = await (0, redis_1.cacheGet)(key);
            if (cachedData) {
                logger_1.default.debug(`Cache hit for ${key}`);
                return res.json(cachedData);
            }
            // Store original send function
            const originalSend = res.json;
            // Override json method to cache the response
            res.json = function (body) {
                (0, redis_1.cacheSet)(key, body, duration).catch(error => {
                    logger_1.default.error('Cache set error:', error);
                });
                return originalSend.call(this, body);
            };
            next();
        }
        catch (error) {
            logger_1.default.error('Cache middleware error:', error);
            next();
        }
    };
};
exports.cacheMiddleware = cacheMiddleware;
//# sourceMappingURL=cache.js.map