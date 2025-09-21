/**
 * Market Controller - Handles market data endpoints including OHLC
 * Purpose: Controller layer for market data API endpoints
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { asyncHandler } from '../utils/asyncHandler.js';
import { createSuccessResponse, createErrorResponse } from '../utils/response.utils.js';
import ohlcService from '../services/market/ohlcService.js';
import logger from '../utils/logger.js';

class MarketController {
  
  /**
   * Get OHLC data for a symbol
   * @route GET /api/v1/market/:symbol/ohlc
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getOHLCData = asyncHandler(async (req, res) => {
    const { symbol } = req.params;
    const { 
      interval = '1d', 
      indicators = '', 
      period = '1mo',
      forceRefresh = false 
    } = req.query;

    logger.info('OHLC data request', { symbol, interval, indicators, period });

    // Validate symbol
    if (!symbol || symbol.trim().length === 0) {
      return res.status(400).json(
        createErrorResponse('Symbol is required', 'INVALID_SYMBOL')
      );
    }

    try {
      // Parse indicators from comma-separated string
      const indicatorList = indicators 
        ? indicators.split(',').map(i => i.trim()).filter(i => i.length > 0)
        : [];

      // Fetch OHLC data with indicators
      const ohlcData = await ohlcService.getOHLC(
        symbol.toUpperCase(), 
        interval, 
        indicatorList,
        { 
          period,
          forceRefresh: forceRefresh === 'true' 
        }
      );

      // Add metadata to response
      const response = {
        ...ohlcData,
        meta: {
          symbol: symbol.toUpperCase(),
          interval,
          requestedIndicators: indicatorList,
          period,
          supportedIntervals: ohlcService.getSupportedIntervals(),
          supportedIndicators: ohlcService.getSupportedIndicators()
        }
      };

      res.json(createSuccessResponse(response, 'OHLC data retrieved successfully'));

    } catch (error) {
      logger.error('Error fetching OHLC data', { 
        symbol, 
        interval, 
        indicators,
        error: error.message 
      });

      // Determine appropriate error status
      let statusCode = 500;
      let errorCode = 'FETCH_ERROR';

      if (error.message.includes('Unsupported interval')) {
        statusCode = 400;
        errorCode = 'INVALID_INTERVAL';
      } else if (error.message.includes('No OHLC data found')) {
        statusCode = 404;
        errorCode = 'NO_DATA_FOUND';
      } else if (error.message.includes('Failed to fetch OHLC data')) {
        statusCode = 503;
        errorCode = 'SERVICE_UNAVAILABLE';
      }

      res.status(statusCode).json(
        createErrorResponse(error.message, errorCode, {
          symbol: symbol.toUpperCase(),
          interval,
          indicators: indicatorList
        })
      );
    }
  });

  /**
   * Get supported intervals
   * @route GET /api/v1/market/intervals
   */
  getSupportedIntervals = asyncHandler(async (req, res) => {
    const intervals = ohlcService.getSupportedIntervals();
    
    res.json(createSuccessResponse({
      intervals,
      count: intervals.length
    }, 'Supported intervals retrieved'));
  });

  /**
   * Get supported technical indicators
   * @route GET /api/v1/market/indicators
   */
  getSupportedIndicators = asyncHandler(async (req, res) => {
    const indicators = ohlcService.getSupportedIndicators();
    
    res.json(createSuccessResponse({
      indicators,
      count: indicators.length,
      usage: {
        examples: [
          'ema:9 - 9-period Exponential Moving Average',
          'sma:20 - 20-period Simple Moving Average',
          'rsi:14 - 14-period Relative Strength Index',
          'macd:12,26,9 - MACD with 12,26,9 periods',
          'bb:20,2 - Bollinger Bands with 20 periods and 2 std dev'
        ]
      }
    }, 'Supported indicators retrieved'));
  });

  /**
   * Health check for market data service
   * @route GET /api/v1/market/health
   */
  healthCheck = asyncHandler(async (req, res) => {
    try {
      // Test basic functionality with a simple request
      const testSymbol = 'AAPL';
      const healthData = await ohlcService.getOHLC(testSymbol, '1d', [], { 
        period: '5d',
        forceRefresh: false 
      });

      const isHealthy = healthData && healthData.data && healthData.data.length > 0;

      res.json(createSuccessResponse({
        status: isHealthy ? 'healthy' : 'degraded',
        service: 'market-data',
        timestamp: new Date().toISOString(),
        checks: {
          ohlcService: isHealthy ? 'pass' : 'fail',
          yahooFinance: isHealthy ? 'pass' : 'fail',
          cache: healthData.stale ? 'degraded' : 'pass'
        },
        version: '1.0.0'
      }, isHealthy ? 'Market service is healthy' : 'Market service is degraded'));

    } catch (error) {
      logger.error('Market service health check failed', { error: error.message });
      
      res.status(503).json(createErrorResponse(
        'Market service health check failed',
        'SERVICE_UNHEALTHY',
        {
          timestamp: new Date().toISOString(),
          error: error.message
        }
      ));
    }
  });
}

export default new MarketController();
