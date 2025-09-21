/**
 * Redis client configuration and connection
 * Purpose: Caching and pub/sub for real-time updates
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import Redis from 'ioredis';
import { config } from '../config/index.js';
import logger from '../utils/logger.js';

class RedisClient {
  constructor() {
    this.client = null;
    this.publisher = null;
    this.subscriber = null;
  }

  /**
   * Initialize Redis connections
   */
  async connect() {
    try {
      const redisConfig = {
        host: config.REDIS_HOST || 'localhost',
        port: config.REDIS_PORT || 6379,
        password: config.REDIS_PASSWORD,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
        lazyConnect: true,
        connectTimeout: 5000,
      };

      // Main client for caching
      this.client = new Redis(redisConfig);
      
      // Publisher for real-time updates
      this.publisher = new Redis(redisConfig);
      
      // Subscriber for real-time updates
      this.subscriber = new Redis(redisConfig);

      await Promise.race([
        Promise.all([
          this.client.connect(),
          this.publisher.connect(),
          this.subscriber.connect()
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Redis connection timeout')), 5000)
        )
      ]);

      logger.info('Redis clients connected successfully');

      // Handle connection events
      this.client.on('error', (err) => {
        logger.error({ error: err }, 'Redis client error');
      });

      this.publisher.on('error', (err) => {
        logger.error({ error: err }, 'Redis publisher error');
      });

      this.subscriber.on('error', (err) => {
        logger.error({ error: err }, 'Redis subscriber error');
      });

    } catch (error) {
      logger.warn({ error }, 'Failed to connect to Redis - running in degraded mode without caching');
      
      // Set clients to null to indicate Redis is unavailable
      this.client = null;
      this.publisher = null;
      this.subscriber = null;
      
      // Don't throw - allow app to continue without Redis
      return false;
    }
  }

  /**
   * Get cached data
   * @param {string} key - Cache key
   * @returns {Promise<any>} Parsed data or null
   */
  async get(key) {
    if (!this.client) {
      logger.debug({ key }, 'Redis unavailable - cache miss');
      return null;
    }
    
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error({ error, key }, 'Failed to get from cache');
      return null;
    }
  }

  /**
   * Set cached data with TTL
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   * @param {number} ttl - Time to live in seconds
   */
  async set(key, data, ttl = 300) {
    if (!this.client) {
      logger.debug({ key }, 'Redis unavailable - skipping cache set');
      return;
    }
    
    try {
      await this.client.setex(key, ttl, JSON.stringify(data));
    } catch (error) {
      logger.error({ error, key }, 'Failed to set cache');
    }
  }

  /**
   * Delete cached data
   * @param {string} key - Cache key
   */
  async del(key) {
    if (!this.client) {
      logger.debug({ key }, 'Redis unavailable - skipping cache delete');
      return;
    }
    
    try {
      await this.client.del(key);
    } catch (error) {
      logger.error({ error, key }, 'Failed to delete from cache');
    }
  }

  /**
   * Publish message to channel
   * @param {string} channel - Channel name
   * @param {any} data - Data to publish
   */
  async publish(channel, data) {
    if (!this.publisher) {
      logger.debug({ channel }, 'Redis unavailable - skipping publish');
      return;
    }
    
    try {
      await this.publisher.publish(channel, JSON.stringify(data));
    } catch (error) {
      logger.error({ error, channel }, 'Failed to publish message');
    }
  }

  /**
   * Subscribe to channel
   * @param {string} channel - Channel name
   * @param {Function} callback - Message handler
   */
  async subscribe(channel, callback) {
    if (!this.subscriber) {
      logger.debug({ channel }, 'Redis unavailable - skipping subscribe');
      return;
    }
    
    try {
      await this.subscriber.subscribe(channel);
      this.subscriber.on('message', (receivedChannel, message) => {
        if (receivedChannel === channel) {
          try {
            const data = JSON.parse(message);
            callback(data);
          } catch (error) {
            logger.error({ error, channel, message }, 'Failed to parse subscribed message');
          }
        }
      });
    } catch (error) {
      logger.error({ error, channel }, 'Failed to subscribe to channel');
    }
  }

  /**
   * Close all Redis connections
   */
  async disconnect() {
    try {
      if (this.client || this.publisher || this.subscriber) {
        await Promise.all([
          this.client?.quit(),
          this.publisher?.quit(),
          this.subscriber?.quit(),
        ]);
        logger.info('Redis clients disconnected');
      }
    } catch (error) {
      logger.error({ error }, 'Error disconnecting Redis clients');
    }
  }

  /**
   * Check if Redis is available
   * @returns {boolean} True if Redis is connected
   */
  isConnected() {
    return !!(this.client && this.publisher && this.subscriber);
  }
}

// Create singleton instance
const redisClient = new RedisClient();

export default redisClient;
