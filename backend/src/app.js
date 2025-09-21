/**
 * Express application configuration
 * Purpose: Main application setup with middleware, routes, and error handling
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { config } from "./config/index.js";
import logger from "./utils/logger.js";

const app = express();

// Request ID middleware for tracking
app.use((req, res, next) => {
    req.id = req.headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    res.setHeader('x-request-id', req.id);
    next();
});

// CORS configuration
const corsOrigin = config.CORS_ORIGIN.split(',').map(origin => origin.trim());
app.use(cors({
    origin: corsOrigin,
    credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Global rate limiting
const globalRateLimit = rateLimit({
    windowMs: config.RATE_LIMIT_WINDOW_MS,
    max: config.RATE_LIMIT_MAX_REQUESTS,
    message: {
        error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn({ 
            ip: req.ip, 
            userAgent: req.get('User-Agent'),
            path: req.path 
        }, 'Rate limit exceeded');
        res.status(429).json({
            error: 'Too many requests from this IP, please try again later.',
        });
    },
});

app.use(globalRateLimit);

// Request logging middleware
app.use((req, res, next) => {
    logger.info({
        requestId: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
    }, 'Incoming request');
    next();
});

// Health check endpoint
app.get("/health", (req, res) => {
    return res.status(200).json({
        status: "OK",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: "1.0.0",
    });
});

// API routes
import stockRoutes from "./routes/stock.route.js";
import marketRoutes from "./routes/market.route.js";

app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Trading Analytics API Server",
        version: "1.0.0",
        timestamp: new Date().toISOString(),
        endpoints: {
            health: "/health",
            stocks: "/api/v1/stock",
            market: "/api/v1/market",
        },
    });
});

app.use("/api/v1/stock", stockRoutes);
app.use("/api/v1/market", marketRoutes);

// 404 handler
app.use((req, res) => {
    logger.warn({ 
        path: req.originalUrl, 
        method: req.method,
        ip: req.ip 
    }, '404 - Route not found');
    
    return res.status(404).json({
        error: "Route not found",
        path: req.originalUrl,
        method: req.method,
    });
});

// Global error handler
app.use((err, req, res, next) => {
    logger.error({
        requestId: req.id,
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
    }, 'Unhandled error');

    const statusCode = err.statusCode || 500;
    return res.status(statusCode).json({
        error: config.NODE_ENV === 'development' ? err.message : 'Internal server error',
        requestId: req.id,
        ...(config.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

export { app };