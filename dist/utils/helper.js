"use strict";
// import { Response } from 'express';
Object.defineProperty(exports, "__esModule", { value: true });
exports.retry = exports.sleep = exports.removeNullUndefined = exports.paginate = exports.deepClone = exports.calculatePercentage = exports.formatDate = exports.formatCurrency = exports.generateRandomString = exports.sendSuccess = exports.sendError = exports.sendResponse = exports.formatResponse = void 0;
/**
 * Format API response
 */
const formatResponse = (success, data, message, error) => {
    return {
        success,
        ...(data !== undefined && { data }),
        ...(message && { message }),
        ...(error && { error }),
        timestamp: new Date().toISOString()
    };
};
exports.formatResponse = formatResponse;
/**
 * Send standardized API response
 */
const sendResponse = (res, statusCode, success, data, message, error) => {
    return res.status(statusCode).json((0, exports.formatResponse)(success, data, message, error));
};
exports.sendResponse = sendResponse;
/**
 * Send error response (helper for common error cases)
 */
const sendError = (res, statusCode, error, details) => {
    return res.status(statusCode).json({
        success: false,
        error,
        ...(details && { details }),
        timestamp: new Date().toISOString()
    });
};
exports.sendError = sendError;
/**
 * Send success response (helper for common success cases)
 */
const sendSuccess = (res, statusCode, data, message) => {
    return res.status(statusCode).json({
        success: true,
        ...(data && { data }),
        ...(message && { message }),
        timestamp: new Date().toISOString()
    });
};
exports.sendSuccess = sendSuccess;
/**
 * Generate random string
 */
const generateRandomString = (length = 32) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};
exports.generateRandomString = generateRandomString;
/**
 * Format currency
 */
const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency
    }).format(amount);
};
exports.formatCurrency = formatCurrency;
/**
 * Format date
 */
const formatDate = (date, format = 'YYYY-MM-DD') => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return format
        .replace('YYYY', year.toString())
        .replace('MM', month)
        .replace('DD', day);
};
exports.formatDate = formatDate;
/**
 * Calculate percentage
 */
const calculatePercentage = (value, total) => {
    if (total === 0)
        return 0;
    return (value / total) * 100;
};
exports.calculatePercentage = calculatePercentage;
/**
 * Deep clone object
 */
const deepClone = (obj) => {
    return JSON.parse(JSON.stringify(obj));
};
exports.deepClone = deepClone;
/**
 * Pagination helper
 */
const paginate = (page = 1, limit = 10) => {
    const pageNum = Math.max(1, page);
    const limitNum = Math.min(100, Math.max(1, limit));
    const skip = (pageNum - 1) * limitNum;
    return {
        skip,
        limit: limitNum,
        page: pageNum
    };
};
exports.paginate = paginate;
/**
 * Filter null/undefined values from object
 */
const removeNullUndefined = (obj) => {
    const result = {};
    for (const key in obj) {
        if (obj[key] !== null && obj[key] !== undefined) {
            result[key] = obj[key];
        }
    }
    return result;
};
exports.removeNullUndefined = removeNullUndefined;
/**
 * Sleep/delay function
 */
const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};
exports.sleep = sleep;
/**
 * Retry function with exponential backoff
 */
const retry = async (fn, retries = 3, delay = 1000) => {
    try {
        return await fn();
    }
    catch (error) {
        if (retries === 0)
            throw error;
        await (0, exports.sleep)(delay);
        return (0, exports.retry)(fn, retries - 1, delay * 2);
    }
};
exports.retry = retry;
/**
 * Generate random string
 * @param length - Length of the random string
 * @returns Random string
 */
//# sourceMappingURL=helper.js.map