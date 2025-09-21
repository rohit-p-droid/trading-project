/**
 * OHLC Service - Handles OHLC data and technical indicators
 * Purpose: Fetch candlestick data and compute technical indicators
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import yahooFinance from 'yahoo-finance2';
import {
  EMA,
  SMA,
  RSI,
  MACD,
  BollingerBands
} from 'technicalindicators';
import logger from '../../utils/logger.js';
import redisClient from '../../db/redis.js';

class OHLCService {
  constructor() {
    this.supportedIntervals = {
      '1m': '1m',
      '5m': '5m', 
      '15m': '15m',
      '1h': '1h',
      '1d': '1d',
      '1wk': '1wk'
    };
    
    this.defaultIndicatorParams = {
      ema: 9,
      sma: 20,
      rsi: 14,
      macd: { fast: 12, slow: 26, signal: 9 },
      bb: { period: 20, stddev: 2 }
    };
  }

  /**
   * Get OHLC data with optional technical indicators
   * @param {string} symbol - Stock symbol (e.g., 'AAPL', '^NSEI')
   * @param {string} interval - Time interval (1m, 5m, 15m, 1h, 1d, 1wk)
   * @param {Array} indicators - Array of indicator strings (e.g., ['ema:9', 'rsi:14'])
   * @param {Object} options - Additional options
   * @returns {Object} OHLC data with indicators
   */
  async getOHLC(symbol, interval = '1d', indicators = [], options = {}) {
    try {
      logger.info('Fetching OHLC data', { symbol, interval, indicators });

      // Validate interval
      if (!this.supportedIntervals[interval]) {
        throw new Error(`Unsupported interval: ${interval}. Supported: ${Object.keys(this.supportedIntervals).join(', ')}`);
      }

      // Check cache first
      const cacheKey = `market:ohlc:${symbol}:${interval}`;
      const cached = await this.getFromCache(cacheKey);
      
      if (cached && !options.forceRefresh) {
        logger.info('Returning cached OHLC data', { symbol, interval });
        const result = cached; // Already parsed by RedisClient
        
        // Apply indicators to cached data if requested
        if (indicators.length > 0) {
          result.data = this.applyIndicators(result.data, indicators);
          result.indicators = indicators;
        }
        
        result.stale = true;
        return result;
      }

      // Fetch fresh data from Yahoo Finance
      const ohlcData = await this.fetchOHLCFromYahoo(symbol, interval, options);
      
      // Normalize data
      const normalizedData = this.normalizeOHLCData(ohlcData);
      
      // Apply indicators if requested
      let dataWithIndicators = normalizedData;
      if (indicators.length > 0) {
        dataWithIndicators = this.applyIndicators(normalizedData, indicators);
      }

      const result = {
        symbol,
        interval,
        indicators,
        data: dataWithIndicators,
        stale: false,
        fetchedAt: new Date().toISOString(),
        count: dataWithIndicators.length
      };

      // Cache the result (without indicators to keep cache lean)
      await this.cacheOHLCData(cacheKey, {
        ...result,
        data: normalizedData,
        indicators: []
      });

      return result;

    } catch (error) {
      logger.error('Error fetching OHLC data', { 
        symbol, 
        interval, 
        indicators,
        error: error.message 
      });

      // Try to return stale cache on error
      const cacheKey = `market:ohlc:${symbol}:${interval}`;
      const staleCache = await this.getFromCache(cacheKey);
      
      if (staleCache) {
        logger.warn('Returning stale cache due to error', { symbol, interval });
        const result = staleCache; // Already parsed by RedisClient
        result.stale = true;
        result.error = error.message;
        
        if (indicators.length > 0) {
          result.data = this.applyIndicators(result.data, indicators);
          result.indicators = indicators;
        }
        
        return result;
      }

      throw error;
    }
  }

  /**
   * Fetch OHLC data from Yahoo Finance
   */
  async fetchOHLCFromYahoo(symbol, interval, options = {}) {
    const { period1, period2 } = this.getDateRange(interval, options.period || '1mo');
    
    const queryOptions = {
      period1,
      period2,
      interval: this.supportedIntervals[interval]
    };

    logger.info('Fetching from Yahoo Finance', { symbol, queryOptions });

    try {
      const result = await yahooFinance.historical(symbol, queryOptions);
      
      if (!result || result.length === 0) {
        throw new Error(`No OHLC data found for symbol: ${symbol}`);
      }

      return result;
    } catch (error) {
      logger.error('Yahoo Finance API error', { symbol, error: error.message });
      throw new Error(`Failed to fetch OHLC data: ${error.message}`);
    }
  }

  /**
   * Normalize OHLC data to consistent format
   */
  normalizeOHLCData(rawData) {
    return rawData.map(candle => ({
      ts: new Date(candle.date).getTime(),
      open: Number(candle.open || 0),
      high: Number(candle.high || 0),
      low: Number(candle.low || 0),
      close: Number(candle.close || 0),
      volume: Number(candle.volume || 0)
    })).sort((a, b) => a.ts - b.ts); // Ensure chronological order
  }

  /**
   * Apply technical indicators to OHLC data
   */
  applyIndicators(ohlcData, indicators) {
    if (!indicators || indicators.length === 0) {
      return ohlcData;
    }

    const closes = ohlcData.map(d => d.close);
    const highs = ohlcData.map(d => d.high);
    const lows = ohlcData.map(d => d.low);
    const volumes = ohlcData.map(d => d.volume);

    const indicatorResults = {};

    // Parse and calculate each indicator
    indicators.forEach(indicatorStr => {
      const { type, params } = this.parseIndicatorString(indicatorStr);
      
      try {
        switch (type.toLowerCase()) {
          case 'ema':
            indicatorResults.ema = EMA.calculate({
              values: closes,
              period: params.period || this.defaultIndicatorParams.ema
            });
            break;
            
          case 'sma':
            indicatorResults.sma = SMA.calculate({
              values: closes,
              period: params.period || this.defaultIndicatorParams.sma
            });
            break;
            
          case 'rsi':
            indicatorResults.rsi = RSI.calculate({
              values: closes,
              period: params.period || this.defaultIndicatorParams.rsi
            });
            break;
            
          case 'macd':
            const macdResult = MACD.calculate({
              values: closes,
              fastPeriod: params.fast || this.defaultIndicatorParams.macd.fast,
              slowPeriod: params.slow || this.defaultIndicatorParams.macd.slow,
              signalPeriod: params.signal || this.defaultIndicatorParams.macd.signal
            });
            indicatorResults.macd = macdResult;
            break;
            
          case 'bb':
          case 'bollinger':
            const bbResult = BollingerBands.calculate({
              values: closes,
              period: params.period || this.defaultIndicatorParams.bb.period,
              stdDev: params.stddev || this.defaultIndicatorParams.bb.stddev
            });
            indicatorResults.bb = bbResult;
            break;
            
          default:
            logger.warn('Unsupported indicator type', { type });
        }
      } catch (error) {
        logger.error('Error calculating indicator', { type, error: error.message });
      }
    });

    // Merge indicators with OHLC data
    return this.mergeIndicatorsWithOHLC(ohlcData, indicatorResults);
  }

  /**
   * Parse indicator string (e.g., "ema:9", "macd:12,26,9")
   */
  parseIndicatorString(indicatorStr) {
    const [type, paramStr] = indicatorStr.split(':');
    const params = {};

    if (paramStr) {
      const values = paramStr.split(',').map(v => parseInt(v.trim()));
      
      switch (type.toLowerCase()) {
        case 'ema':
        case 'sma':
        case 'rsi':
          params.period = values[0];
          break;
        case 'macd':
          params.fast = values[0] || 12;
          params.slow = values[1] || 26;
          params.signal = values[2] || 9;
          break;
        case 'bb':
        case 'bollinger':
          params.period = values[0] || 20;
          params.stddev = values[1] || 2;
          break;
      }
    }

    return { type, params };
  }

  /**
   * Merge calculated indicators with OHLC data
   */
  mergeIndicatorsWithOHLC(ohlcData, indicatorResults) {
    return ohlcData.map((candle, index) => {
      const merged = { ...candle };

      // Add indicator values at corresponding index
      Object.entries(indicatorResults).forEach(([indicator, values]) => {
        if (values && values[index] !== undefined) {
          if (indicator === 'macd') {
            merged.macd = values[index];
          } else if (indicator === 'bb') {
            merged.bb = values[index];
          } else {
            merged[indicator] = values[index];
          }
        }
      });

      return merged;
    });
  }

  /**
   * Get date range for fetching data
   */
  getDateRange(interval, period = '1mo') {
    const now = new Date();
    let startDate = new Date();

    // Calculate start date based on period
    switch (period) {
      case '1d':
        startDate.setDate(now.getDate() - 1);
        break;
      case '5d':
        startDate.setDate(now.getDate() - 5);
        break;
      case '1mo':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case '3mo':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case '6mo':
        startDate.setMonth(now.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      case '2y':
        startDate.setFullYear(now.getFullYear() - 2);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    return {
      period1: startDate,
      period2: now
    };
  }

  /**
   * Cache OHLC data
   */
  async cacheOHLCData(key, data) {
    try {
      if (redisClient && redisClient.isConnected()) {
        await redisClient.set(key, data, 60); // 60 seconds TTL
        logger.debug('Cached OHLC data', { key });
      }
    } catch (error) {
      logger.warn('Failed to cache OHLC data', { key, error: error.message });
    }
  }

  /**
   * Get OHLC data from cache
   */
  async getFromCache(key) {
    try {
      if (redisClient && redisClient.isConnected()) {
        const cached = await redisClient.get(key);
        if (cached) {
          logger.debug('Cache hit for OHLC data', { key });
        }
        return cached;
      }
    } catch (error) {
      logger.warn('Failed to get OHLC data from cache', { key, error: error.message });
    }
    return null;
  }

  /**
   * Get supported intervals
   */
  getSupportedIntervals() {
    return Object.keys(this.supportedIntervals);
  }

  /**
   * Get supported indicators
   */
  getSupportedIndicators() {
    return [
      { name: 'EMA', key: 'ema', description: 'Exponential Moving Average' },
      { name: 'SMA', key: 'sma', description: 'Simple Moving Average' },
      { name: 'RSI', key: 'rsi', description: 'Relative Strength Index' },
      { name: 'MACD', key: 'macd', description: 'Moving Average Convergence Divergence' },
      { name: 'Bollinger Bands', key: 'bb', description: 'Bollinger Bands' }
    ];
  }
}

export default new OHLCService();
