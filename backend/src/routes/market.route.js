/**
 * Market Routes - API routes for market data including OHLC
 * Purpose: Define API endpoints for market data services
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { Router } from 'express';
import marketController from '../controllers/market.controller.js';

const router = Router();

/**
 * @route GET /api/v1/market/:symbol/ohlc
 * @desc Get OHLC (candlestick) data for a symbol with optional technical indicators
 * @param {string} symbol - Stock symbol (AAPL, ^NSEI, etc.)
 * @query {string} interval - Time interval (1m, 5m, 15m, 1h, 1d, 1wk) [default: 1d]
 * @query {string} indicators - Comma-separated list of indicators (ema:9, sma:20, rsi:14, macd:12,26,9, bb:20,2)
 * @query {string} period - Data period (1d, 5d, 1mo, 3mo, 6mo, 1y, 2y) [default: 1mo]
 * @query {boolean} forceRefresh - Force refresh from source (bypasses cache) [default: false]
 * @access Public
 * @example 
 * GET /api/v1/market/AAPL/ohlc?interval=1d&indicators=ema:9,rsi:14&period=1mo
 */
router.get('/:symbol/ohlc', marketController.getOHLCData);

/**
 * @route GET /api/v1/market/intervals
 * @desc Get list of supported time intervals
 * @access Public
 */
router.get('/intervals', marketController.getSupportedIntervals);

/**
 * @route GET /api/v1/market/indicators  
 * @desc Get list of supported technical indicators with usage examples
 * @access Public
 */
router.get('/indicators', marketController.getSupportedIndicators);

/**
 * @route GET /api/v1/market/health
 * @desc Health check for market data service
 * @access Public
 */
router.get('/health', marketController.healthCheck);

export default router;
