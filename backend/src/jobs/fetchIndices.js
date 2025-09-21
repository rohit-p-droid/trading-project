/**
 * Fetch Indices Job
 * Purpose: BullMQ worker to fetch and update indices data every 30 seconds
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { Worker, Queue } from 'bullmq';
import redisClient from '../db/redis.js';
import logger from '../utils/logger.js';
import { getIndices } from '../services/market/indicesService.js';
import { publishToWebSocket } from '../services/websocket/websocketService.js';

const QUEUE_NAME = 'indices-fetch';
const JOB_NAME = 'fetch-indices';
const CHANNEL_NAME = 'indices:live';

// Metrics tracking
let fetchMetrics = {
    successCount: 0,
    failureCount: 0,
    lastSuccess: null,
    lastFailure: null,
    lastDuration: 0
};

/**
 * Create and configure the indices fetch queue
 */
export const createIndicesQueue = () => {
    if (!redisClient.isConnected()) {
        logger.warn('Redis not available - indices queue disabled');
        return null;
    }

    const queue = new Queue(QUEUE_NAME, {
        connection: redisClient.client,
        defaultJobOptions: {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 2000,
            },
            removeOnComplete: 5,
            removeOnFail: 10,
        }
    });

    logger.info('Indices fetch queue created successfully');
    return queue;
};

/**
 * Job processor function
 * @param {Object} job - BullMQ job object
 */
const processIndicesFetch = async (job) => {
    const startTime = Date.now();
    const jobId = job.id;

    logger.info('Starting indices fetch job', {
        jobId,
        timestamp: new Date().toISOString()
    });

    try {
        // Fetch indices data
        const indicesData = await getIndices({
            cacheTTL: 30 // 30 seconds cache
        });

        const duration = Date.now() - startTime;

        // Update metrics
        fetchMetrics.successCount++;
        fetchMetrics.lastSuccess = new Date().toISOString();
        fetchMetrics.lastDuration = duration;

        // Publish to WebSocket channel for live updates
        const payload = {
            type: 'indices_update',
            data: indicesData.data,
            fetchedAt: indicesData.fetchedAt,
            stale: indicesData.stale,
            metrics: {
                duration,
                success: true
            }
        };

        // Publish to WebSocket subscribers
        await publishToWebSocket(CHANNEL_NAME, payload);

        logger.info('Indices fetch job completed successfully', {
            jobId,
            duration,
            indicesCount: indicesData.data?.length || 0,
            stale: indicesData.stale,
            successCount: fetchMetrics.successCount
        });

        return {
            success: true,
            indicesCount: indicesData.data?.length || 0,
            duration,
            fetchedAt: indicesData.fetchedAt
        };

    } catch (error) {
        const duration = Date.now() - startTime;

        // Update failure metrics
        fetchMetrics.failureCount++;
        fetchMetrics.lastFailure = new Date().toISOString();

        logger.error('Indices fetch job failed', {
            jobId,
            error: error.message,
            duration,
            failureCount: fetchMetrics.failureCount
        });

        // Publish error notification to WebSocket
        const errorPayload = {
            type: 'indices_error',
            error: error.message,
            timestamp: new Date().toISOString(),
            metrics: {
                duration,
                success: false,
                failureCount: fetchMetrics.failureCount
            }
        };

        await publishToWebSocket(CHANNEL_NAME, errorPayload);

        // Re-throw to mark job as failed
        throw error;
    }
};

/**
 * Create and start the indices fetch worker
 */
export const createIndicesWorker = () => {
    if (!redisClient.isConnected()) {
        logger.warn('Redis not available - indices worker disabled');
        return null;
    }

    const worker = new Worker(QUEUE_NAME, processIndicesFetch, {
        connection: redisClient.client,
        concurrency: 1, // Process one job at a time
        maxStalledCount: 1,
        stalledInterval: 30000, // 30 seconds
    });

    // Worker event handlers
    worker.on('completed', (job, result) => {
        logger.info('Indices fetch job completed', {
            jobId: job.id,
            result
        });
    });

    worker.on('failed', (job, error) => {
        logger.error('Indices fetch job failed', {
            jobId: job?.id,
            error: error.message,
            stack: error.stack
        });
    });

    worker.on('stalled', (jobId) => {
        logger.warn('Indices fetch job stalled', { jobId });
    });

    worker.on('error', (error) => {
        logger.error('Indices worker error', {
            error: error.message,
            stack: error.stack
        });
    });

    logger.info('Indices fetch worker created and started');
    return worker;
};

/**
 * Schedule recurring indices fetch job
 * @param {Object} queue - BullMQ queue instance
 */
export const scheduleIndicesFetch = async (queue) => {
    if (!queue) {
        logger.warn('Queue not available - cannot schedule indices fetch');
        return;
    }

    try {
        // Remove existing repeatable jobs
        const repeatableJobs = await queue.getRepeatableJobs();
        for (const job of repeatableJobs) {
            if (job.name === JOB_NAME) {
                await queue.removeRepeatableByKey(job.key);
                logger.info('Removed existing repeatable indices job', { key: job.key });
            }
        }

        // Add new repeatable job - every 30 seconds
        await queue.add(JOB_NAME, {}, {
            repeat: {
                every: 30000, // 30 seconds
            },
            jobId: `${JOB_NAME}-${Date.now()}` // Unique job ID
        });

        logger.info('Scheduled indices fetch job', {
            jobName: JOB_NAME,
            interval: '30 seconds'
        });

        // Also add immediate job for first execution
        await queue.add(JOB_NAME, {}, {
            delay: 1000 // 1 second delay
        });

        logger.info('Added immediate indices fetch job');

    } catch (error) {
        logger.error('Error scheduling indices fetch job', {
            error: error.message
        });
        throw error;
    }
};

/**
 * Get fetch metrics
 * @returns {Object} Current fetch metrics
 */
export const getFetchMetrics = () => {
    return {
        ...fetchMetrics,
        totalJobs: fetchMetrics.successCount + fetchMetrics.failureCount,
        successRate: fetchMetrics.successCount + fetchMetrics.failureCount > 0 
            ? (fetchMetrics.successCount / (fetchMetrics.successCount + fetchMetrics.failureCount) * 100).toFixed(2)
            : 0
    };
};

/**
 * Initialize indices background jobs
 */
export const initializeIndicesJobs = async () => {
    try {
        if (!redis || redis.status !== 'ready') {
            logger.warn('Redis not available - skipping indices jobs initialization');
            return { queue: null, worker: null };
        }

        const queue = createIndicesQueue();
        const worker = createIndicesWorker();

        if (queue) {
            await scheduleIndicesFetch(queue);
        }

        logger.info('Indices background jobs initialized successfully');

        return { queue, worker };

    } catch (error) {
        logger.error('Error initializing indices jobs', {
            error: error.message
        });
        throw error;
    }
};

export default {
    initializeIndicesJobs,
    createIndicesQueue,
    createIndicesWorker,
    scheduleIndicesFetch,
    getFetchMetrics
};
