import { createClient } from 'redis';
import logger from './logger';
import dotenv from 'dotenv';

dotenv.config();

let redisClient: any = null;
let isRedisAvailable = false;

// Function to create Redis client based on available configuration
const createRedisClient = () => {
  try {
    // Method 1: Using REDIS_URL (for Upstash, Heroku, etc.)
    if (process.env.REDIS_URL) {
      logger.info('Connecting to Redis using REDIS_URL');
      const client = createClient({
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
      logger.info('Connecting to Redis using individual parameters');
      const redisUrl = `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`;
      
      const config: any = {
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
      
      const client = createClient(config);
      return client;
    }
    
    // Method 3: Local Redis (default)
    logger.info('Connecting to local Redis at redis://localhost:6379');
    const client = createClient({
      url: 'redis://localhost:6379'
    });
    return client;
    
  } catch (error: any) {
    logger.error('Error creating Redis client:', error.message);
    return null;
  }
};

// Initialize Redis client
redisClient = createRedisClient();

if (redisClient) {
  redisClient.on('error', (err: Error) => {
    logger.error('Redis Client Error:', err.message);
    isRedisAvailable = false;
  });

  redisClient.on('connect', () => {
    logger.info('Redis connected successfully');
    isRedisAvailable = true;
  });

  redisClient.on('ready', () => {
    logger.info('Redis client is ready to use');
    isRedisAvailable = true;
  });

  redisClient.on('reconnecting', () => {
    logger.warn('Redis client reconnecting...');
  });

  redisClient.on('end', () => {
    logger.warn('Redis connection ended');
    isRedisAvailable = false;
  });
}

export const connectRedis = async (): Promise<void> => {
  if (!redisClient) {
    logger.warn('Redis client not available, running without cache');
    return;
  }
  
  try {
    await redisClient.connect();
    logger.info('Redis connection established');
  } catch (error: any) {
    logger.error('Failed to connect to Redis:', error.message);
    logger.warn('Continuing without Redis cache...');
    isRedisAvailable = false;
  }
};

export const disconnectRedis = async (): Promise<void> => {
  if (redisClient && isRedisAvailable) {
    try {
      await redisClient.quit();
      logger.info('Redis disconnected successfully');
    } catch (error: any) {
      logger.error('Error disconnecting Redis:', error.message);
    }
  }
};

export const cacheGet = async (key: string): Promise<any | null> => {
  if (!redisClient || !isRedisAvailable) {
    return null;
  }
  
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error: any) {
    logger.error('Cache get error:', error.message);
    return null;
  }
};

export const cacheSet = async (key: string, value: any, ttl: number = 300): Promise<void> => {
  if (!redisClient || !isRedisAvailable) {
    return;
  }
  
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
  } catch (error: any) {
    logger.error('Cache set error:', error.message);
  }
};

export const cacheDelete = async (pattern: string): Promise<void> => {
  if (!redisClient || !isRedisAvailable) {
    return;
  }
  
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(keys);
    }
  } catch (error: any) {
    logger.error('Cache delete error:', error.message);
  }
};

export const cacheClear = async (): Promise<void> => {
  if (!redisClient || !isRedisAvailable) {
    return;
  }
  
  try {
    await redisClient.flushAll();
    logger.info('Cache cleared successfully');
  } catch (error: any) {
    logger.error('Cache clear error:', error.message);
  }
};

export const isCacheAvailable = (): boolean => {
  return isRedisAvailable;
};

export { redisClient };