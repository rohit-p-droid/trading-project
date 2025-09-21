/**
 * Top Movers Service - Fetch and normalize top gainers/losers data
 * Purpose: Business logic for fetching NSE top gainers and losers
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import yahooFinance from 'yahoo-finance2';
import logger from '../../utils/logger.js';
import redisClient from '../../db/redis.js';
import retryClient from '../../lib/http/retryClient.js';

class TopMoversService {
  constructor() {
    this.cacheKeyGainers = 'market:top-gainers';
    this.cacheKeyLosers = 'market:top-losers';
    this.cacheTTL = 60; // 60 seconds

    // NSE top stocks symbols for fallback (configurable mapping)
    this.nseTopSymbols = [
      'RELIANCE.NS', 'HDFCBANK.NS', 'INFY.NS', 'TCS.NS', 'ICICIBANK.NS',
      'KOTAKBANK.NS', 'HINDUNILVR.NS', 'LT.NS', 'SBIN.NS', 'BHARTIARTL.NS',
      'ASIANPAINT.NS', 'ITC.NS', 'AXISBANK.NS', 'MARUTI.NS', 'BAJFINANCE.NS',
      'TITAN.NS', 'ULTRACEMCO.NS', 'SUNPHARMA.NS', 'NESTLEIND.NS', 'WIPRO.NS',
      'ONGC.NS', 'TECHM.NS', 'NTPC.NS', 'POWERGRID.NS', 'TATAMOTORS.NS',
      'HCLTECH.NS', 'COALINDIA.NS', 'GRASIM.NS', 'ADANIENT.NS', 'JSWSTEEL.NS',
      'M&M.NS', 'TATASTEEL.NS', 'SHRIRAMFIN.NS', 'BAJAJFINSV.NS', 'CIPLA.NS',
      'DRREDDY.NS', 'EICHERMOT.NS', 'APOLLOHOSP.NS', 'BPCL.NS', 'DIVISLAB.NS',
      'LTIM.NS', 'TRENT.NS', 'ADANIPORTS.NS', 'BRITANNIA.NS', 'INDUSINDBK.NS',
      'HEROMOTOCO.NS', 'BAJAJ-AUTO.NS', 'UPL.NS', 'HINDALCO.NS', 'GODREJCP.NS'
    ];
  }

  /**
   * Normalize stock data to consistent format
   * @param {Object} quote - Raw quote data
   * @returns {Object} Normalized stock data
   */
  normalizeStockData(quote) {
    const symbol = quote.symbol?.replace('.NS', '') || 'UNKNOWN';
    const regularMarketPrice = quote.regularMarketPrice || 0;
    const regularMarketChange = quote.regularMarketChange || 0;
    const regularMarketChangePercent = quote.regularMarketChangePercent || 0;
    
    return {
      symbol,
      name: quote.shortName || quote.longName || symbol,
      last: Number(regularMarketPrice.toFixed(2)),
      change: Number(regularMarketChange.toFixed(2)),
      percent: Number(regularMarketChangePercent.toFixed(2)),
      volume: quote.regularMarketVolume || 0,
      marketCap: quote.marketCap || null,
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Fetch quotes for multiple symbols using yahoo-finance2
   * @param {string[]} symbols - Array of stock symbols
   * @returns {Promise<Object[]>} Array of normalized stock data
   */
  async fetchQuotesForSymbols(symbols) {
    try {
      logger.debug({ symbols: symbols.slice(0, 5) }, 'Fetching quotes for symbols');
      
      const quotes = await yahooFinance.quote(symbols, {
        fields: [
          'symbol',
          'shortName',
          'longName',
          'regularMarketPrice',
          'regularMarketChange',
          'regularMarketChangePercent',
          'regularMarketVolume',
          'marketCap'
        ]
      });

      const normalizedData = Array.isArray(quotes) 
        ? quotes.map(quote => this.normalizeStockData(quote))
        : [this.normalizeStockData(quotes)];

      return normalizedData.filter(stock => stock.last > 0);
    } catch (error) {
      logger.error({ error, symbols: symbols.slice(0, 5) }, 'Failed to fetch quotes from Yahoo Finance');
      throw error;
    }
  }

  /**
   * Fetch top gainers from NSE using yahoo-finance2
   * @param {number} limit - Number of top gainers to return
   * @returns {Promise<Object[]>} Array of top gainers
   */
  async fetchTopGainers(limit = 5) {
    const cacheKey = `${this.cacheKeyGainers}:${limit}`;
    
    try {
      // Check cache first
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        logger.debug({ limit }, 'Top gainers served from cache');
        return cached;
      }

      // Fetch fresh data
      logger.info({ limit }, 'Fetching top gainers from Yahoo Finance');
      
      // Get quotes for all NSE symbols
      const allQuotes = await this.fetchQuotesForSymbols(this.nseTopSymbols);
      
      // Sort by percentage change (descending) and take top gainers
      const topGainers = allQuotes
        .filter(stock => stock.percent > 0)
        .sort((a, b) => b.percent - a.percent)
        .slice(0, limit);

      // Cache the result
      await redisClient.set(cacheKey, topGainers, this.cacheTTL);

      logger.info({ 
        count: topGainers.length, 
        topGainer: topGainers[0]?.symbol,
        topPercent: topGainers[0]?.percent 
      }, 'Top gainers fetched successfully');

      return topGainers;
    } catch (error) {
      logger.error({ error, limit }, 'Failed to fetch top gainers');
      throw new Error(`Failed to fetch top gainers: ${error.message}`);
    }
  }

  /**
   * Fetch top losers from NSE using yahoo-finance2
   * @param {number} limit - Number of top losers to return
   * @returns {Promise<Object[]>} Array of top losers
   */
  async fetchTopLosers(limit = 5) {
    const cacheKey = `${this.cacheKeyLosers}:${limit}`;
    
    try {
      // Check cache first
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        logger.debug({ limit }, 'Top losers served from cache');
        return cached;
      }

      // Fetch fresh data
      logger.info({ limit }, 'Fetching top losers from Yahoo Finance');
      
      // Get quotes for all NSE symbols
      const allQuotes = await this.fetchQuotesForSymbols(this.nseTopSymbols);
      
      // Sort by percentage change (ascending) and take top losers
      const topLosers = allQuotes
        .filter(stock => stock.percent < 0)
        .sort((a, b) => a.percent - b.percent)
        .slice(0, limit);

      // Cache the result
      await redisClient.set(cacheKey, topLosers, this.cacheTTL);

      logger.info({ 
        count: topLosers.length, 
        topLoser: topLosers[0]?.symbol,
        topPercent: topLosers[0]?.percent 
      }, 'Top losers fetched successfully');

      return topLosers;
    } catch (error) {
      logger.error({ error, limit }, 'Failed to fetch top losers');
      throw new Error(`Failed to fetch top losers: ${error.message}`);
    }
  }

  /**
   * Fetch both top gainers and losers
   * @param {number} limit - Number of stocks in each category
   * @returns {Promise<Object>} Object with gainers and losers arrays
   */
  async fetchTopMovers(limit = 5) {
    try {
      const [gainers, losers] = await Promise.all([
        this.fetchTopGainers(limit),
        this.fetchTopLosers(limit),
      ]);

      const result = {
        gainers,
        losers,
        lastUpdated: new Date().toISOString(),
        limit,
      };

      logger.info({ 
        gainersCount: gainers.length, 
        losersCount: losers.length,
        limit 
      }, 'Top movers fetched successfully');

      return result;
    } catch (error) {
      logger.error({ error, limit }, 'Failed to fetch top movers');
      throw error;
    }
  }

  /**
   * Clear cache for top movers
   */
  async clearCache() {
    try {
      const keys = [
        `${this.cacheKeyGainers}:5`,
        `${this.cacheKeyLosers}:5`,
        `${this.cacheKeyGainers}:10`,
        `${this.cacheKeyLosers}:10`,
      ];

      await Promise.all(keys.map(key => redisClient.del(key)));
      logger.info('Top movers cache cleared');
    } catch (error) {
      logger.error({ error }, 'Failed to clear top movers cache');
    }
  }
}

export default TopMoversService;
