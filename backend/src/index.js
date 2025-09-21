/**
 * Main server entry point
 * Purpose: Initialize database, Redis, WebSocket, background jobs and start server
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { createServer } from 'http';
import { app } from "./app.js";
import connectDB from "./db/index.js";
import redisClient from "./db/redis.js";
import WebSocketService from "./services/websocket/websocketService.js";
import TopMoversJob from "./jobs/fetchTopMovers.js";
import "./jobs/fetchIndices.js"; // Initialize indices background job
import { config } from "./config/index.js";
import logger from "./utils/logger.js";

// Create HTTP server
const httpServer = createServer(app);

// Initialize services
const webSocketService = new WebSocketService();
const topMoversJob = new TopMoversJob();

/**
 * Initialize all services
 */
async function initializeServices() {
    try {
        // Connect to MongoDB
        await connectDB();
        logger.info('MongoDB connected successfully');

        // Try to connect to Redis (graceful degradation if unavailable)
        const redisConnected = await redisClient.connect();
        if (redisConnected !== false) {
            logger.info('Redis connected successfully');
        } else {
            logger.warn('Redis unavailable - running without caching and real-time features');
        }

        // Initialize WebSocket service
        webSocketService.initialize(httpServer);
        logger.info('WebSocket service initialized');

        // Initialize background jobs only if Redis is available
        if (redisClient.isConnected()) {
            await topMoversJob.initialize();
            
            // Schedule recurring job to fetch top movers every 60 seconds
            await topMoversJob.scheduleRecurringJob('*/60 * * * * *');
            
            // Add initial job
            await topMoversJob.addJob();
            
            logger.info('Background jobs initialized and scheduled');
            logger.info('Indices background job is running automatically every 30 seconds');
        } else {
            logger.warn('Background jobs disabled - Redis unavailable');
        }

    } catch (error) {
        logger.error({ error }, 'Failed to initialize services');
        throw error;
    }
}

/**
 * Graceful shutdown handler
 */
async function gracefulShutdown(signal) {
    logger.info({ signal }, 'Received shutdown signal, starting graceful shutdown...');

    try {
        // Close HTTP server
        httpServer.close(() => {
            logger.info('HTTP server closed');
        });

        // Close WebSocket service
        await webSocketService.close();

        // Close background jobs
        await topMoversJob.close();

        // Close Redis connections
        await redisClient.disconnect();

        logger.info('Graceful shutdown completed');
        process.exit(0);
    } catch (error) {
        logger.error({ error }, 'Error during graceful shutdown');
        process.exit(1);
    }
}

/**
 * Start the server
 */
async function startServer() {
    try {
        await initializeServices();

        const port = config.PORT || 8000;
        httpServer.listen(port, () => {
            logger.info({
                port,
                environment: config.NODE_ENV,
                corsOrigin: config.CORS_ORIGIN,
            }, 'Trading Analytics API Server started successfully');
        });

        // Setup graceful shutdown handlers
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));

        // Handle uncaught exceptions
        process.on('uncaughtException', (error) => {
            logger.error({ error }, 'Uncaught exception');
            gracefulShutdown('uncaughtException');
        });

        process.on('unhandledRejection', (reason, promise) => {
            logger.error({ reason, promise }, 'Unhandled promise rejection');
            gracefulShutdown('unhandledRejection');
        });

    } catch (error) {
        logger.error({ error }, 'Failed to start server');
        process.exit(1);
    }
}

// Start the server
startServer();
