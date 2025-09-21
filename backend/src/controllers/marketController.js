/**
 * Market Controller - Handle market data API endpoints
 * Purpose: Controllers for market data endpoints (top movers, indices, etc.)
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import Joi from 'joi';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/response.utils.js';
import TopMoversService from '../services/market/topMoversService.js';
import { getIndices, getSupportedIndices, clearIndicesCache } from '../services/market/indicesService.js';
import { createRequestLogger } from '../utils/logger.js';

class MarketController {
  constructor() {
    this.topMoversService = new TopMoversService();
  }

  /**
   * Validation schema for indices query parameters
   */
  indicesSchema = Joi.object({
    symbols: Joi.array().items(Joi.string()).single().optional(),
    exchange: Joi.string().valid('NSE', 'BSE', 'NYSE', 'NASDAQ').optional(),
    cacheTTL: Joi.number().integer().min(10).max(300).default(30),
  });

  /**
   * Get market indices data
   * @route GET /api/v1/market/indices
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getIndices = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'getIndices' });

    // Validate query parameters
    const { error, value } = this.indicesSchema.validate(req.query);
    if (error) {
      logger.warn({ error: error.details }, 'Invalid query parameters');
      return res.status(400).json(
        new ApiResponse(400, null, `Invalid parameters: ${error.details[0].message}`)
      );
    }

    const { symbols, exchange, cacheTTL } = value;
    logger.info({ symbols, exchange, cacheTTL }, 'Fetching market indices');

    try {
      const result = await getIndices({
        symbols,
        exchange,
        cacheTTL
      });

      logger.info({ 
        indicesCount: result.data?.length || 0,
        stale: result.stale,
        fetchedAt: result.fetchedAt,
        cacheTTL: result.cacheTTL
      }, 'Market indices fetched successfully');

      return res.status(200).json(
        new ApiResponse(200, result, 'Market indices fetched successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to fetch market indices');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to fetch market indices')
      );
    }
  });

  /**
   * Get supported indices configuration
   * @route GET /api/v1/market/indices/supported
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getSupportedIndices = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'getSupportedIndices' });

    try {
      const supportedIndices = getSupportedIndices();

      logger.info({ count: Object.keys(supportedIndices).length }, 'Supported indices retrieved');

      return res.status(200).json(
        new ApiResponse(200, {
          indices: supportedIndices,
          count: Object.keys(supportedIndices).length
        }, 'Supported indices retrieved successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to get supported indices');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to get supported indices')
      );
    }
  });

  /**
   * Clear indices cache
   * @route DELETE /api/v1/market/indices/cache
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  clearIndicesCache = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'clearIndicesCache' });

    try {
      const success = await clearIndicesCache();
      
      if (success) {
        logger.info('Indices cache cleared successfully');
        return res.status(200).json(
          new ApiResponse(200, null, 'Indices cache cleared successfully')
        );
      } else {
        logger.warn('Failed to clear indices cache');
        return res.status(500).json(
          new ApiResponse(500, null, 'Failed to clear indices cache')
        );
      }
    } catch (error) {
      logger.error({ error }, 'Failed to clear indices cache');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to clear indices cache')
      );
    }
  });

  /**
   * Validation schema for top movers query parameters
   */
  topMoversSchema = Joi.object({
    limit: Joi.number().integer().min(1).max(50).default(5),
    type: Joi.string().valid('gainers', 'losers', 'both').default('both'),
    exchange: Joi.string().valid('NSE', 'BSE', 'nse', 'bse').default('NSE'),
    provider: Joi.string().valid('primary', 'secondary', 'reconciled', 'yahoo', 'fmp').default('reconciled'),
  });

  /**
   * Get top gainers and losers
   * @route GET /api/v1/market/top-movers
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getTopMovers = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'getTopMovers' });

    // Validate query parameters
    const { error, value } = this.topMoversSchema.validate(req.query);
    if (error) {
      logger.warn({ error: error.details }, 'Invalid query parameters');
      return res.status(400).json(
        new ApiResponse(400, null, `Invalid parameters: ${error.details[0].message}`)
      );
    }

    const { limit, type, exchange, provider } = value;
    logger.info({ limit, type, exchange, provider }, 'Fetching top movers');

    try {
      let result;

      switch (type) {
        case 'gainers':
          const gainersResult = await this.topMoversService.getTopMovers({ 
            exchange, 
            limit, 
            type: 'gainers', 
            provider 
          });
          result = { 
            gainers: gainersResult.data,
            fetchedAt: gainersResult.fetchedAt,
            validated: gainersResult.validated,
            validationScore: gainersResult.validationScore,
            sourceList: gainersResult.sourceList,
            cacheTTL: gainersResult.cacheTTL,
            limit 
          };
          break;
        case 'losers':
          const losersResult = await this.topMoversService.getTopMovers({ 
            exchange, 
            limit, 
            type: 'losers', 
            provider 
          });
          result = { 
            losers: losersResult.data,
            fetchedAt: losersResult.fetchedAt,
            validated: losersResult.validated,
            validationScore: losersResult.validationScore,
            sourceList: losersResult.sourceList,
            cacheTTL: losersResult.cacheTTL,
            limit 
          };
          break;
        default:
          // Legacy format for backward compatibility
          result = await this.topMoversService.fetchTopMovers(limit);
      }

      logger.info({ 
        type, 
        limit,
        exchange,
        provider,
        validated: result.validated,
        validationScore: result.validationScore,
        gainersCount: result.gainers?.length || 0,
        losersCount: result.losers?.length || 0 
      }, 'Top movers fetched successfully');

      return res.status(200).json(
        new ApiResponse(200, result, 'Top movers fetched successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to fetch top movers');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to fetch top movers')
      );
    }
  });

  /**
   * Get top gainers only
   * @route GET /api/v1/market/top-gainers
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getTopGainers = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'getTopGainers' });

    const { error, value } = Joi.object({
      limit: Joi.number().integer().min(1).max(50).default(5),
    }).validate(req.query);

    if (error) {
      logger.warn({ error: error.details }, 'Invalid query parameters');
      return res.status(400).json(
        new ApiResponse(400, null, `Invalid parameters: ${error.details[0].message}`)
      );
    }

    const { limit } = value;
    logger.info({ limit }, 'Fetching top gainers');

    try {
      const gainers = await this.topMoversService.fetchTopGainers(limit);

      logger.info({ limit, count: gainers.length }, 'Top gainers fetched successfully');

      return res.status(200).json(
        new ApiResponse(200, {
          gainers,
          lastUpdated: new Date().toISOString(),
          limit,
        }, 'Top gainers fetched successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to fetch top gainers');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to fetch top gainers')
      );
    }
  });

  /**
   * Get top losers only
   * @route GET /api/v1/market/top-losers
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getTopLosers = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'getTopLosers' });

    const { error, value } = Joi.object({
      limit: Joi.number().integer().min(1).max(50).default(5),
    }).validate(req.query);

    if (error) {
      logger.warn({ error: error.details }, 'Invalid query parameters');
      return res.status(400).json(
        new ApiResponse(400, null, `Invalid parameters: ${error.details[0].message}`)
      );
    }

    const { limit } = value;
    logger.info({ limit }, 'Fetching top losers');

    try {
      const losers = await this.topMoversService.fetchTopLosers(limit);

      logger.info({ limit, count: losers.length }, 'Top losers fetched successfully');

      return res.status(200).json(
        new ApiResponse(200, {
          losers,
          lastUpdated: new Date().toISOString(),
          limit,
        }, 'Top losers fetched successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to fetch top losers');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to fetch top losers')
      );
    }
  });

  /**
   * Clear top movers cache
   * @route DELETE /api/v1/market/top-movers/cache
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  clearTopMoversCache = asyncHandler(async (req, res) => {
    const requestId = req.headers['x-request-id'] || `req_${Date.now()}`;
    const logger = createRequestLogger(requestId, { controller: 'MarketController', action: 'clearTopMoversCache' });

    try {
      await this.topMoversService.clearCache();
      logger.info('Top movers cache cleared successfully');

      return res.status(200).json(
        new ApiResponse(200, null, 'Top movers cache cleared successfully')
      );
    } catch (error) {
      logger.error({ error }, 'Failed to clear top movers cache');
      return res.status(500).json(
        new ApiResponse(500, null, 'Failed to clear cache')
      );
    }
  });
}

export default MarketController;
