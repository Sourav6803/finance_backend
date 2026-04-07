"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = exports.isCacheAvailable = exports.cacheClear = exports.cacheDelete = exports.cacheSet = exports.cacheGet = exports.disconnectRedis = exports.connectRedis = void 0;
const redis_1 = require("redis");
const logger_1 = __importDefault(require("./logger"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
let redisClient = null;
exports.redisClient = redisClient;
let isRedisAvailable = false;
// Function to create Redis client based on available configuration
const createRedisClient = () => {
    try {
        // Method 1: Using REDIS_URL (for Upstash, Heroku, etc.)
        if (process.env.REDIS_URL) {
            logger_1.default.info('Connecting to Redis using REDIS_URL');
            const client = (0, redis_1.createClient)({
                url: process.env.REDIS_URL,
                socket: {
                    tls: process.env.REDIS_URL?.includes('upstash') || process.env.REDIS_USE_TLS === 'true',
                    rejectUnauthorized: false // Set to true in production with proper certificates
                }
            });
            return client;
        }
        // Method 2: Using individual connection parameters
        if (process.env.REDIS_HOST) {
            logger_1.default.info('Connecting to Redis using individual parameters');
            const redisUrl = `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`;
            const config = {
                url: redisUrl,
            };
            // Add password if provided
            if (process.env.REDIS_PASSWORD) {
                config.password = process.env.REDIS_PASSWORD;
            }
            // Add TLS for cloud Redis services
            if (process.env.REDIS_USE_TLS === 'true' || process.env.REDIS_HOST?.includes('upstash.io')) {
                config.socket = {
                    tls: true,
                    rejectUnauthorized: false // Set to true in production with proper certificates
                };
            }
            const client = (0, redis_1.createClient)(config);
            return client;
        }
        // Method 3: Local Redis (default)
        logger_1.default.info('Connecting to local Redis at redis://localhost:6379');
        const client = (0, redis_1.createClient)({
            url: 'redis://localhost:6379'
        });
        return client;
    }
    catch (error) {
        logger_1.default.error('Error creating Redis client:', error.message);
        return null;
    }
};
// Initialize Redis client
exports.redisClient = redisClient = createRedisClient();
if (redisClient) {
    redisClient.on('error', (err) => {
        logger_1.default.error('Redis Client Error:', err.message);
        isRedisAvailable = false;
    });
    redisClient.on('connect', () => {
        logger_1.default.info('Redis connected successfully');
        isRedisAvailable = true;
    });
    redisClient.on('ready', () => {
        logger_1.default.info('Redis client is ready to use');
        isRedisAvailable = true;
    });
    redisClient.on('reconnecting', () => {
        logger_1.default.warn('Redis client reconnecting...');
    });
    redisClient.on('end', () => {
        logger_1.default.warn('Redis connection ended');
        isRedisAvailable = false;
    });
}
const connectRedis = async () => {
    if (!redisClient) {
        logger_1.default.warn('Redis client not available, running without cache');
        return;
    }
    try {
        await redisClient.connect();
        logger_1.default.info('Redis connection established');
    }
    catch (error) {
        logger_1.default.error('Failed to connect to Redis:', error.message);
        logger_1.default.warn('Continuing without Redis cache...');
        isRedisAvailable = false;
    }
};
exports.connectRedis = connectRedis;
const disconnectRedis = async () => {
    if (redisClient && isRedisAvailable) {
        try {
            await redisClient.quit();
            logger_1.default.info('Redis disconnected successfully');
        }
        catch (error) {
            logger_1.default.error('Error disconnecting Redis:', error.message);
        }
    }
};
exports.disconnectRedis = disconnectRedis;
const cacheGet = async (key) => {
    if (!redisClient || !isRedisAvailable) {
        return null;
    }
    try {
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    }
    catch (error) {
        logger_1.default.error('Cache get error:', error.message);
        return null;
    }
};
exports.cacheGet = cacheGet;
const cacheSet = async (key, value, ttl = 300) => {
    if (!redisClient || !isRedisAvailable) {
        return;
    }
    try {
        await redisClient.setEx(key, ttl, JSON.stringify(value));
    }
    catch (error) {
        logger_1.default.error('Cache set error:', error.message);
    }
};
exports.cacheSet = cacheSet;
const cacheDelete = async (pattern) => {
    if (!redisClient || !isRedisAvailable) {
        return;
    }
    try {
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    }
    catch (error) {
        logger_1.default.error('Cache delete error:', error.message);
    }
};
exports.cacheDelete = cacheDelete;
const cacheClear = async () => {
    if (!redisClient || !isRedisAvailable) {
        return;
    }
    try {
        await redisClient.flushAll();
        logger_1.default.info('Cache cleared successfully');
    }
    catch (error) {
        logger_1.default.error('Cache clear error:', error.message);
    }
};
exports.cacheClear = cacheClear;
const isCacheAvailable = () => {
    return isRedisAvailable;
};
exports.isCacheAvailable = isCacheAvailable;
//# sourceMappingURL=redis.js.map