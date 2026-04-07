// import { Response } from 'express';

// /**
//  * Format API response
//  */
// export const formatResponse = (success: boolean, data?: any, message?: string, error?: string) => {
//   return {
//     success,
//     ...(data && { data }),
//     ...(message && { message }),
//     ...(error && { error }),
//     timestamp: new Date().toISOString()
//   };
// };

// /**
//  * Send standardized API response
//  */
// export const sendResponse = (res: Response, statusCode: number, success: boolean, data?: any, message?: string, error?: string) => {
//   return res.status(statusCode).json(formatResponse(success, data, message, error));
// };

// /**
//  * Generate random string
//  */
// export const generateRandomString = (length: number = 32): string => {
//   const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
//   let result = '';
//   for (let i = 0; i < length; i++) {
//     result += chars.charAt(Math.floor(Math.random() * chars.length));
//   }
//   return result;
// };

// /**
//  * Format currency
//  */
// export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
//   return new Intl.NumberFormat('en-US', {
//     style: 'currency',
//     currency
//   }).format(amount);
// };

// /**
//  * Format date
//  */
// export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
//   const d = new Date(date);
//   const year = d.getFullYear();
//   const month = String(d.getMonth() + 1).padStart(2, '0');
//   const day = String(d.getDate()).padStart(2, '0');
  
//   return format
//     .replace('YYYY', year.toString())
//     .replace('MM', month)
//     .replace('DD', day);
// };

// /**
//  * Calculate percentage
//  */
// export const calculatePercentage = (value: number, total: number): number => {
//   if (total === 0) return 0;
//   return (value / total) * 100;
// };

// /**
//  * Deep clone object
//  */
// export const deepClone = <T>(obj: T): T => {
//   return JSON.parse(JSON.stringify(obj));
// };

// /**
//  * Pagination helper
//  */
// export const paginate = (page: number = 1, limit: number = 10) => {
//   const pageNum = Math.max(1, page);
//   const limitNum = Math.min(100, Math.max(1, limit));
//   const skip = (pageNum - 1) * limitNum;
  
//   return {
//     skip,
//     limit: limitNum,
//     page: pageNum
//   };
// };

// /**
//  * Filter null/undefined values from object
//  */
// export const removeNullUndefined = (obj: any): any => {
//   const result: any = {};
//   for (const key in obj) {
//     if (obj[key] !== null && obj[key] !== undefined) {
//       result[key] = obj[key];
//     }
//   }
//   return result;
// };

// /**
//  * Sleep/delay function
//  */
// export const sleep = (ms: number): Promise<void> => {
//   return new Promise(resolve => setTimeout(resolve, ms));
// };

// /**
//  * Retry function with exponential backoff
//  */
// export const retry = async <T>(
//   fn: () => Promise<T>,
//   retries: number = 3,
//   delay: number = 1000
// ): Promise<T> => {
//   try {
//     return await fn();
//   } catch (error) {
//     if (retries === 0) throw error;
//     await sleep(delay);
//     return retry(fn, retries - 1, delay * 2);
//   }
// };


import { Response } from 'express';

/**
 * Format API response
 */
export const formatResponse = (
  success: boolean, 
  data?: any, 
  message?: string, 
  error?: string
) => {
  return {
    success,
    ...(data !== undefined && { data }),
    ...(message && { message }),
    ...(error && { error }),
    timestamp: new Date().toISOString()
  };
};

/**
 * Send standardized API response
 */
export const sendResponse = (
  res: Response, 
  statusCode: number, 
  success: boolean, 
  data?: any, 
  message?: string, 
  error?: string
) => {
  return res.status(statusCode).json(formatResponse(success, data, message, error));
};

/**
 * Send error response (helper for common error cases)
 */
export const sendError = (
  res: Response,
  statusCode: number,
  error: string,
  details?: any
) => {
  return res.status(statusCode).json({
    success: false,
    error,
    ...(details && { details }),
    timestamp: new Date().toISOString()
  });
};

/**
 * Send success response (helper for common success cases)
 */
export const sendSuccess = (
  res: Response,
  statusCode: number,
  data?: any,
  message?: string
) => {
  return res.status(statusCode).json({
    success: true,
    ...(data && { data }),
    ...(message && { message }),
    timestamp: new Date().toISOString()
  });
};

/**
 * Generate random string
 */
export const generateRandomString = (length: number = 32): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Format currency
 */
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amount);
};

/**
 * Format date
 */
export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  
  return format
    .replace('YYYY', year.toString())
    .replace('MM', month)
    .replace('DD', day);
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value: number, total: number): number => {
  if (total === 0) return 0;
  return (value / total) * 100;
};

/**
 * Deep clone object
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Pagination helper
 */
export const paginate = (page: number = 1, limit: number = 10) => {
  const pageNum = Math.max(1, page);
  const limitNum = Math.min(100, Math.max(1, limit));
  const skip = (pageNum - 1) * limitNum;
  
  return {
    skip,
    limit: limitNum,
    page: pageNum
  };
};

/**
 * Filter null/undefined values from object
 */
export const removeNullUndefined = (obj: any): any => {
  const result: any = {};
  for (const key in obj) {
    if (obj[key] !== null && obj[key] !== undefined) {
      result[key] = obj[key];
    }
  }
  return result;
};

/**
 * Sleep/delay function
 */
export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Retry function with exponential backoff
 */
export const retry = async <T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    if (retries === 0) throw error;
    await sleep(delay);
    return retry(fn, retries - 1, delay * 2);
  }
};


/**
 * Generate random string
 * @param length - Length of the random string
 * @returns Random string
 */
