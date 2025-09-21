/**
 * Redis Configuration
 * Purpose: Redis client configuration and connection management
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import Redis from 'ioredis';
import { config } from './index.js';
import logger from '../utils/logger.js';

let redisClient = null;

/**
 * Initialize Redis connection
 */
const initializeRedis = () => {
  if (!config.REDIS_URL) {
    logger.warn('Redis URL not configured, running without Redis cache');
    return null;
  }

  try {
    redisClient = new Redis(config.REDIS_URL, {
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      enableOfflineQueue: false,
      lazyConnect: true,
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });

    redisClient.on('error', (error) => {
      logger.error('Redis connection error:', error.message);
    });

    redisClient.on('close', () => {
      logger.warn('Redis connection closed');
    });

    return redisClient;
  } catch (error) {
    logger.error('Failed to initialize Redis:', error.message);
    return null;
  }
};

// Initialize Redis client
redisClient = initializeRedis();

/**
 * Get Redis client instance
 * @returns {Redis|null} Redis client or null if not configured
 */
export const getRedisClient = () => {
  return redisClient;
};

/**
 * Close Redis connection
 */
export const closeRedis = async () => {
  if (redisClient) {
    try {
      await redisClient.quit();
      logger.info('Redis connection closed');
    } catch (error) {
      logger.error('Error closing Redis connection:', error.message);
    }
  }
};

export { redisClient };
