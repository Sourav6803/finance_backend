import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { cacheGet, cacheSet } from '../config/redis';
import logger from '../config/logger';

export const cacheMiddleware = (duration: number = 300) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }
    
    const key = `cache:${req.user?.id || 'anonymous'}:${req.originalUrl}`;
    
    try {
      const cachedData = await cacheGet(key);
      
      if (cachedData) {
        logger.debug(`Cache hit for ${key}`);
        return res.json(cachedData);
      }
      
      // Store original send function
      const originalSend = res.json;
      
      // Override json method to cache the response
      res.json = function(body) {
        cacheSet(key, body, duration).catch(error => {
          logger.error('Cache set error:', error);
        });
        return originalSend.call(this, body);
      };
      
      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next();
    }
  };
};