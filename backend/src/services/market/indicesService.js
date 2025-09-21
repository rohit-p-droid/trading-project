/**
 * Market Indices Service
 * Purpose: Fetch and cache real-time data for major stock indices
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import yahooFinance from 'yahoo-finance2';
import redisClient from '../../db/redis.js';
import logger from '../../utils/logger.js';

const CACHE_KEY = 'market:indices';
const DEFAULT_TTL = 30; // 30 seconds

// Supported indices configuration
const INDICES_CONFIG = {
    // Indian Indices
    '^NSEI': { name: 'NIFTY 50', exchange: 'NSE' },
    '^BSESN': { name: 'BSE SENSEX', exchange: 'BSE' },
    '^NSEBANK': { name: 'BANK NIFTY', exchange: 'NSE' },
    
    // Global Indices
    '^IXIC': { name: 'NASDAQ Composite', exchange: 'NASDAQ' },
    '^DJI': { name: 'Dow Jones Industrial Average', exchange: 'NYSE' },
    '^GSPC': { name: 'S&P 500', exchange: 'NYSE' }
};

/**
 * Normalize index data from yahoo-finance2 response
 * @param {Object} quoteData - Raw quote data from yahoo-finance2
 * @param {string} symbol - Index symbol
 * @returns {Object} Normalized index data
 */
const normalizeIndexData = (quoteData, symbol) => {
    if (!quoteData) {
        throw new Error(`No data received for symbol: ${symbol}`);
    }

    const config = INDICES_CONFIG[symbol];
    const last = quoteData.regularMarketPrice || quoteData.price || 0;
    const previousClose = quoteData.regularMarketPreviousClose || quoteData.previousClose || last;
    
    // Calculate change and percentage
    const change = last - previousClose;
    const percent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

    return {
        symbol: symbol,
        name: config?.name || quoteData.longName || quoteData.shortName || symbol,
        last: Number(last.toFixed(2)),
        previousClose: Number(previousClose.toFixed(2)),
        change: Number(change.toFixed(2)),
        percent: Number(percent.toFixed(2)),
        volume: quoteData.regularMarketVolume || quoteData.volume || 0,
        exchange: config?.exchange || quoteData.exchange || 'Unknown',
        ts: new Date().toISOString()
    };
};

/**
 * Fetch indices data from cache
 * @returns {Object|null} Cached indices data or null
 */
const getCachedIndices = async () => {
    try {
        if (!redisClient.isConnected()) {
            logger.warn('Redis not available for indices cache retrieval');
            return null;
        }

        const cached = await redisClient.client.get(CACHE_KEY);
        if (cached) {
            const data = JSON.parse(cached);
            logger.info('Retrieved indices from cache', {
                count: data.data?.length || 0,
                fetchedAt: data.fetchedAt
            });
            return data;
        }
    } catch (error) {
        logger.error('Error retrieving indices from cache', { error: error.message });
    }
    return null;
};

/**
 * Cache indices data in Redis
 * @param {Object} data - Indices data to cache
 * @param {number} ttl - Time to live in seconds
 */
const cacheIndices = async (data, ttl = DEFAULT_TTL) => {
    try {
        if (!redisClient.isConnected()) {
            logger.warn('Redis not available for indices caching');
            return;
        }

        await redisClient.client.setex(CACHE_KEY, ttl, JSON.stringify(data));
        logger.info('Cached indices data', {
            count: data.data?.length || 0,
            ttl: ttl
        });
    } catch (error) {
        logger.error('Error caching indices data', { error: error.message });
    }
};

/**
 * Fetch indices data from Yahoo Finance
 * @param {Array} symbols - Array of index symbols to fetch
 * @returns {Array} Array of normalized index data
 */
const fetchIndicesFromYahoo = async (symbols) => {
    const results = [];
    const errors = [];

    for (const symbol of symbols) {
        try {
            logger.info('Fetching index data from Yahoo Finance', { symbol });
            
            const quote = await yahooFinance.quote(symbol);
            const normalizedData = normalizeIndexData(quote, symbol);
            results.push(normalizedData);

            logger.info('Successfully fetched index data', {
                symbol: normalizedData.symbol,
                name: normalizedData.name,
                last: normalizedData.last,
                change: normalizedData.change,
                percent: normalizedData.percent
            });

        } catch (error) {
            logger.error('Error fetching index data', {
                symbol,
                error: error.message
            });
            errors.push({ symbol, error: error.message });
        }
    }

    if (errors.length > 0) {
        logger.warn('Some indices failed to fetch', {
            successCount: results.length,
            errorCount: errors.length,
            errors
        });
    }

    return results;
};

/**
 * Get indices data with caching and fallback
 * @param {Object} options - Configuration options
 * @param {Array} options.symbols - Index symbols to fetch (optional, defaults to all)
 * @param {string} options.exchange - Filter by exchange (optional)
 * @param {number} options.cacheTTL - Cache TTL in seconds (optional)
 * @returns {Object} Indices data with metadata
 */
export const getIndices = async (options = {}) => {
    const {
        symbols = Object.keys(INDICES_CONFIG),
        exchange,
        cacheTTL = DEFAULT_TTL
    } = options;

    const requestId = Math.random().toString(36).substring(7);
    
    logger.info('Starting indices fetch', {
        requestId,
        symbols,
        exchange,
        cacheTTL
    });

    try {
        // Filter symbols by exchange if specified
        const filteredSymbols = exchange 
            ? symbols.filter(symbol => INDICES_CONFIG[symbol]?.exchange === exchange)
            : symbols;

        // Check cache first
        const cached = await getCachedIndices();
        if (cached && !cached.stale) {
            // Filter cached data if exchange filter is applied
            if (exchange) {
                const filteredData = cached.data.filter(item => item.exchange === exchange);
                return {
                    ...cached,
                    data: filteredData
                };
            }
            return cached;
        }

        // Fetch fresh data from Yahoo Finance
        const indicesData = await fetchIndicesFromYahoo(filteredSymbols);

        const response = {
            data: indicesData,
            fetchedAt: new Date().toISOString(),
            stale: false,
            cacheTTL
        };

        // Cache the results
        await cacheIndices(response, cacheTTL);

        logger.info('Indices fetch completed successfully', {
            requestId,
            count: indicesData.length,
            fetchedAt: response.fetchedAt
        });

        return response;

    } catch (error) {
        logger.error('Error in getIndices', {
            requestId,
            error: error.message
        });

        // Fallback to stale cache if available
        const staleCache = await getCachedIndices();
        if (staleCache) {
            logger.warn('Returning stale cache due to fetch failure', {
                requestId,
                staleFetchedAt: staleCache.fetchedAt
            });
            
            return {
                ...staleCache,
                stale: true
            };
        }

        // No cache available, throw error
        throw new Error(`Failed to fetch indices: ${error.message}`);
    }
};

/**
 * Get supported indices configuration
 * @returns {Object} Indices configuration
 */
export const getSupportedIndices = () => {
    return INDICES_CONFIG;
};

/**
 * Clear indices cache
 * @returns {boolean} Success status
 */
export const clearIndicesCache = async () => {
    try {
        if (!redisClient.isConnected()) {
            logger.warn('Redis not available for cache clearing');
            return false;
        }

        await redisClient.client.del(CACHE_KEY);
        logger.info('Indices cache cleared successfully');
        return true;
    } catch (error) {
        logger.error('Error clearing indices cache', { error: error.message });
        return false;
    }
};

export default {
    getIndices,
    getSupportedIndices,
    clearIndicesCache
};
