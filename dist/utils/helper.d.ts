import { Response } from 'express';
/**
 * Format API response
 */
export declare const formatResponse: (success: boolean, data?: any, message?: string, error?: string) => {
    timestamp: string;
    error?: string | undefined;
    message?: string | undefined;
    data?: any;
    success: boolean;
};
/**
 * Send standardized API response
 */
export declare const sendResponse: (res: Response, statusCode: number, success: boolean, data?: any, message?: string, error?: string) => Response<any, Record<string, any>>;
/**
 * Send error response (helper for common error cases)
 */
export declare const sendError: (res: Response, statusCode: number, error: string, details?: any) => Response<any, Record<string, any>>;
/**
 * Send success response (helper for common success cases)
 */
export declare const sendSuccess: (res: Response, statusCode: number, data?: any, message?: string) => Response<any, Record<string, any>>;
/**
 * Generate random string
 */
export declare const generateRandomString: (length?: number) => string;
/**
 * Format currency
 */
export declare const formatCurrency: (amount: number, currency?: string) => string;
/**
 * Format date
 */
export declare const formatDate: (date: Date | string, format?: string) => string;
/**
 * Calculate percentage
 */
export declare const calculatePercentage: (value: number, total: number) => number;
/**
 * Deep clone object
 */
export declare const deepClone: <T>(obj: T) => T;
/**
 * Pagination helper
 */
export declare const paginate: (page?: number, limit?: number) => {
    skip: number;
    limit: number;
    page: number;
};
/**
 * Filter null/undefined values from object
 */
export declare const removeNullUndefined: (obj: any) => any;
/**
 * Sleep/delay function
 */
export declare const sleep: (ms: number) => Promise<void>;
/**
 * Retry function with exponential backoff
 */
export declare const retry: <T>(fn: () => Promise<T>, retries?: number, delay?: number) => Promise<T>;
/**
 * Generate random string
 * @param length - Length of the random string
 * @returns Random string
 */
//# sourceMappingURL=helper.d.ts.map