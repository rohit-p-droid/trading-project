/**
 * Background job for fetching top movers data
 * Purpose: Scheduled job to refresh top movers cache and publish real-time updates
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { Worker, Queue } from 'bullmq';
import TopMoversService from '../services/market/topMoversService.js';
import redisClient from '../db/redis.js';
import logger from '../utils/logger.js';
import { config } from '../config/index.js';

class TopMoversJob {
  constructor() {
    this.topMoversService = new TopMoversService();
    this.queueName = 'market-data';
    this.jobName = 'fetch-top-movers';
    
    // Redis connection config for BullMQ
    this.redisConfig = {
      host: config.REDIS_HOST || 'localhost',
      port: config.REDIS_PORT || 6379,
      password: config.REDIS_PASSWORD,
    };

    this.queue = null;
    this.worker = null;
  }

  /**
   * Initialize queue and worker
   */
  async initialize() {
    // Check if Redis is available before creating BullMQ instances
    if (!redisClient.isConnected()) {
      logger.warn('Redis unavailable - TopMovers background job disabled');
      return false;
    }

    try {
      // Create queue
      this.queue = new Queue(this.queueName, {
        connection: this.redisConfig,
        defaultJobOptions: {
          removeOnComplete: 10,
          removeOnFail: 5,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      });

      // Create worker
      this.worker = new Worker(
        this.queueName,
        this.processJob.bind(this),
        {
          connection: this.redisConfig,
          concurrency: 1,
        }
      );

      // Setup event handlers
      this.setupEventHandlers();

      logger.info('Top movers job queue and worker initialized');
    } catch (error) {
      logger.error({ error }, 'Failed to initialize top movers job');
      throw error;
    }
  }

  /**
   * Setup event handlers for queue and worker
   */
  setupEventHandlers() {
    // Worker events
    this.worker.on('completed', (job) => {
      logger.info({ jobId: job.id }, 'Top movers job completed successfully');
    });

    this.worker.on('failed', (job, err) => {
      logger.error({ jobId: job?.id, error: err }, 'Top movers job failed');
    });

    this.worker.on('error', (err) => {
      logger.error({ error: err }, 'Top movers worker error');
    });

    // Queue events
    this.queue.on('error', (err) => {
      logger.error({ error: err }, 'Top movers queue error');
    });
  }

  /**
   * Process the top movers job
   * @param {Object} job - BullMQ job object
   */
  async processJob(job) {
    const jobLogger = logger.child({ jobId: job.id, jobName: job.name });
    jobLogger.info('Processing top movers job');

    try {
      const { limit = 5, exchange = 'NSE' } = job.data;

      // Fetch fresh top movers data using reconciled approach
      const [gainersResult, losersResult] = await Promise.all([
        this.topMoversService.getTopMovers({ 
          exchange, 
          limit, 
          type: 'gainers', 
          provider: 'reconciled' 
        }),
        this.topMoversService.getTopMovers({ 
          exchange, 
          limit, 
          type: 'losers', 
          provider: 'reconciled' 
        })
      ]);

      const fullPayload = {
        gainers: gainersResult.data,
        losers: losersResult.data,
        fetchedAt: gainersResult.fetchedAt,
        validated: gainersResult.validated && losersResult.validated,
        validationScore: {
          gainers: gainersResult.validationScore,
          losers: losersResult.validationScore
        },
        sourceList: gainersResult.sourceList,
        exchange,
        limit
      };

      // Store in Redis with specific keys for each type
      await Promise.all([
        redisClient.set(`market:top-movers:${exchange.toLowerCase()}:gainers`, gainersResult, 60),
        redisClient.set(`market:top-movers:${exchange.toLowerCase()}:losers`, losersResult, 60),
        redisClient.set(`market:top-movers:${exchange.toLowerCase()}:combined`, fullPayload, 60)
      ]);

      // Publish real-time update via Redis pub/sub
      await redisClient.publish('indices:top-movers', {
        type: 'top-movers-update',
        exchange,
        data: fullPayload,
        timestamp: new Date().toISOString(),
      });

      jobLogger.info({
        gainersCount: fullPayload.gainers.length,
        losersCount: fullPayload.losers.length,
        validated: fullPayload.validated,
        validationScore: fullPayload.validationScore
      }, 'Top movers data fetched and published successfully');

      return {
        success: true,
        gainersCount: fullPayload.gainers.length,
        losersCount: fullPayload.losers.length,
        validated: fullPayload.validated,
        validationScore: fullPayload.validationScore,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      jobLogger.error({ error }, 'Failed to process top movers job');
      
      // Increment failure metric
      this.topMoversService.metricsCounts.failures++;
      
      // Try to fallback to last cached value
      try {
        const fallbackKey = `market:top-movers:NSE:combined`;
        const fallbackData = await redisClient.get(fallbackKey);
        
        if (fallbackData) {
          jobLogger.warn('Using fallback cached data due to provider failure');
          
          // Publish stale data with warning
          await redisClient.publish('indices:top-movers', {
            type: 'top-movers-update',
            exchange: 'NSE',
            data: { ...fallbackData, stale: true },
            timestamp: new Date().toISOString(),
          });
          
          return {
            success: false,
            fallback: true,
            timestamp: new Date().toISOString(),
            error: error.message
          };
        }
      } catch (fallbackError) {
        jobLogger.error({ fallbackError }, 'Fallback strategy also failed');
      }
      
      throw error;
    }
  }

  /**
   * Schedule recurring job to fetch top movers
   * @param {string} cronPattern - Cron pattern for scheduling
   */
  async scheduleRecurringJob(cronPattern = '*/60 * * * * *') { // Every 60 seconds
    if (!this.queue) {
      logger.warn('Top movers job queue not available - skipping schedule');
      return;
    }
    
    try {
      // Remove existing repeatable jobs
      const repeatableJobs = await this.queue.getRepeatableJobs();
      for (const job of repeatableJobs) {
        if (job.name === this.jobName) {
          await this.queue.removeRepeatableByKey(job.key);
        }
      }

      // Add new repeatable job
      await this.queue.add(
        this.jobName,
        { limit: 5 },
        {
          repeat: {
            pattern: cronPattern,
          },
          jobId: 'top-movers-recurring',
        }
      );

      logger.info({ cronPattern }, 'Top movers recurring job scheduled');
    } catch (error) {
      logger.error({ error, cronPattern }, 'Failed to schedule top movers job');
      throw error;
    }
  }

  /**
   * Add one-time job to fetch top movers
   * @param {Object} data - Job data
   */
  async addJob(data = {}) {
    if (!this.queue) {
      logger.warn('Top movers job queue not available - skipping add job');
      return null;
    }
    
    try {
      const job = await this.queue.add(this.jobName, {
        limit: 5,
        ...data,
      });

      logger.info({ jobId: job.id }, 'Top movers job added to queue');
      return job;
    } catch (error) {
      logger.error({ error, data }, 'Failed to add top movers job');
      throw error;
    }
  }

  /**
   * Get queue statistics
   */
  async getQueueStats() {
    if (!this.queue) {
      return {
        waiting: 0,
        active: 0,
        completed: 0,
        failed: 0,
        status: 'unavailable'
      };
    }
    
    try {
      const [waiting, active, completed, failed] = await Promise.all([
        this.queue.getWaiting(),
        this.queue.getActive(),
        this.queue.getCompleted(),
        this.queue.getFailed(),
      ]);

      return {
        waiting: waiting.length,
        active: active.length,
        completed: completed.length,
        failed: failed.length,
      };
    } catch (error) {
      logger.error({ error }, 'Failed to get queue stats');
      return null;
    }
  }

  /**
   * Cleanup and close connections
   */
  async close() {
    try {
      if (this.worker) {
        await this.worker.close();
      }
      if (this.queue) {
        await this.queue.close();
      }
      logger.info('Top movers job queue and worker closed');
    } catch (error) {
      logger.error({ error }, 'Error closing top movers job');
    }
  }
}

export default TopMoversJob;
