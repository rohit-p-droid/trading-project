/**
 * Market Routes - Define endpoints for market data
 * Purpose: Route definitions for market data API endpoints
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import MarketController from '../controllers/marketController.js';

const router = Router();
const marketController = new MarketController();

// Rate limiting for market data endpoints
const marketRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute per IP
  message: {
    error: 'Too many requests to market endpoints, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all market routes
router.use(marketRateLimit);

/**
 * @swagger
 * /api/v1/market/top-movers:
 *   get:
 *     summary: Get top gainers and losers with multi-source reconciliation
 *     description: Fetch top performing stocks (gainers/losers) from NSE with enhanced accuracy through provider reconciliation
 *     tags: [Market]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 5
 *         description: Number of stocks to return in each category
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [gainers, losers, both]
 *           default: both
 *         description: Type of data to fetch
 *       - in: query
 *         name: exchange
 *         schema:
 *           type: string
 *           enum: [NSE, BSE, nse, bse]
 *           default: NSE
 *         description: Stock exchange to query
 *       - in: query
 *         name: provider
 *         schema:
 *           type: string
 *           enum: [primary, secondary, reconciled, yahoo, fmp]
 *           default: reconciled
 *         description: Data provider strategy (reconciled uses multi-source validation)
 *     responses:
 *       200:
 *         description: Successfully fetched top movers with validation metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     gainers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/StockWithConsensus'
 *                     losers:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/StockWithConsensus'
 *                     fetchedAt:
 *                       type: string
 *                       format: date-time
 *                     validated:
 *                       type: boolean
 *                       description: True if consensus >= 3 out of 5 stocks
 *                     validationScore:
 *                       type: integer
 *                       description: Number of stocks with consensus (0-5)
 *                     sourceList:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Data providers used
 *                     cacheTTL:
 *                       type: integer
 *                       description: Cache time-to-live in seconds
 *                     limit:
 *                       type: integer
 *                 message:
 *                   type: string
 *                   example: "Top movers fetched successfully"
 *       400:
 *         description: Invalid query parameters
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.get('/top-movers', marketController.getTopMovers);

/**
 * @swagger
 * /api/v1/market/top-gainers:
 *   get:
 *     summary: Get top gainers only
 *     description: Fetch top gaining stocks from NSE
 *     tags: [Market]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 5
 *         description: Number of stocks to return
 *     responses:
 *       200:
 *         description: Successfully fetched top gainers
 *       400:
 *         description: Invalid query parameters
 *       500:
 *         description: Internal server error
 */
router.get('/top-gainers', marketController.getTopGainers);

/**
 * @swagger
 * /api/v1/market/top-losers:
 *   get:
 *     summary: Get top losers only
 *     description: Fetch top losing stocks from NSE
 *     tags: [Market]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 5
 *         description: Number of stocks to return
 *     responses:
 *       200:
 *         description: Successfully fetched top losers
 *       400:
 *         description: Invalid query parameters
 *       500:
 *         description: Internal server error
 */
router.get('/top-losers', marketController.getTopLosers);

/**
 * @swagger
 * /api/v1/market/top-movers/cache:
 *   delete:
 *     summary: Clear top movers cache
 *     description: Clear cached data for top movers (admin endpoint)
 *     tags: [Market]
 *     responses:
 *       200:
 *         description: Cache cleared successfully
 *       500:
 *         description: Internal server error
 */
router.delete('/top-movers/cache', marketController.clearTopMoversCache);

/**
 * @swagger
 * /api/v1/market/indices:
 *   get:
 *     summary: Get market indices data
 *     description: Fetch real-time data for major stock indices (Indian and Global)
 *     tags: [Market]
 *     parameters:
 *       - in: query
 *         name: symbols
 *         schema:
 *           type: array
 *           items:
 *             type: string
 *           example: ["^NSEI", "^BSESN", "^IXIC"]
 *         description: Specific index symbols to fetch (optional)
 *       - in: query
 *         name: exchange
 *         schema:
 *           type: string
 *           enum: [NSE, BSE, NYSE, NASDAQ]
 *         description: Filter indices by exchange (optional)
 *       - in: query
 *         name: cacheTTL
 *         schema:
 *           type: integer
 *           minimum: 10
 *           maximum: 300
 *           default: 30
 *         description: Cache time-to-live in seconds
 *     responses:
 *       200:
 *         description: Successfully fetched market indices
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MarketIndex'
 *                     fetchedAt:
 *                       type: string
 *                       format: date-time
 *                     stale:
 *                       type: boolean
 *                       description: True if returning cached data due to fetch failure
 *                     cacheTTL:
 *                       type: integer
 *                       description: Cache time-to-live in seconds
 *                 message:
 *                   type: string
 *                   example: "Market indices fetched successfully"
 *       400:
 *         description: Invalid query parameters
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.get('/indices', marketController.getIndices);

/**
 * @swagger
 * /api/v1/market/indices/supported:
 *   get:
 *     summary: Get supported indices configuration
 *     description: Retrieve list of all supported market indices with their metadata
 *     tags: [Market]
 *     responses:
 *       200:
 *         description: Successfully retrieved supported indices
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     indices:
 *                       type: object
 *                       additionalProperties:
 *                         $ref: '#/components/schemas/IndexConfig'
 *                     count:
 *                       type: integer
 *                       example: 6
 *                 message:
 *                   type: string
 *                   example: "Supported indices retrieved successfully"
 *       500:
 *         description: Internal server error
 */
router.get('/indices/supported', marketController.getSupportedIndices);

/**
 * @swagger
 * /api/v1/market/indices/cache:
 *   delete:
 *     summary: Clear indices cache
 *     description: Clear cached data for market indices (admin endpoint)
 *     tags: [Market]
 *     responses:
 *       200:
 *         description: Cache cleared successfully
 *       500:
 *         description: Internal server error
 */
router.delete('/indices/cache', marketController.clearIndicesCache);

/**
 * @swagger
 * components:
 *   schemas:
 *     Stock:
 *       type: object
 *       properties:
 *         symbol:
 *           type: string
 *           description: Stock symbol (without .NS suffix)
 *           example: "RELIANCE"
 *         name:
 *           type: string
 *           description: Company name
 *           example: "Reliance Industries Limited"
 *         last:
 *           type: number
 *           description: Last traded price
 *           example: 2456.75
 *         change:
 *           type: number
 *           description: Absolute price change
 *           example: 45.20
 *         percent:
 *           type: number
 *           description: Percentage price change
 *           example: 1.87
 *         volume:
 *           type: integer
 *           description: Trading volume
 *           example: 2567890
 *         marketCap:
 *           type: integer
 *           nullable: true
 *           description: Market capitalization
 *           example: 1650000000000
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Last update timestamp
 *     MarketIndex:
 *       type: object
 *       properties:
 *         symbol:
 *           type: string
 *           description: Index symbol
 *           example: "^NSEI"
 *         name:
 *           type: string
 *           description: Index name
 *           example: "NIFTY 50"
 *         last:
 *           type: number
 *           description: Current index value
 *           example: 19650.25
 *         previousClose:
 *           type: number
 *           description: Previous close value
 *           example: 19588.50
 *         change:
 *           type: number
 *           description: Absolute change
 *           example: 61.75
 *         percent:
 *           type: number
 *           description: Percentage change
 *           example: 0.32
 *         volume:
 *           type: integer
 *           description: Trading volume
 *           example: 245678900
 *         exchange:
 *           type: string
 *           description: Exchange name
 *           example: "NSE"
 *         ts:
 *           type: string
 *           format: date-time
 *           description: Timestamp of data
 *     IndexConfig:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Display name of the index
 *           example: "NIFTY 50"
 *         exchange:
 *           type: string
 *           description: Exchange where the index is listed
 *           example: "NSE"
 */

export default router;
