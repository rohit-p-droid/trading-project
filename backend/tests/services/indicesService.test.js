/**
 * Unit Tests for Indices Service
 * Purpose: Test market indices service functionality with mocked dependencies
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { jest } from '@jest/globals';
import { getIndices, getSupportedIndices, clearIndicesCache } from '../../../src/services/market/indicesService.js';

// Mock dependencies
jest.mock('yahoo-finance2');
jest.mock('../../../src/db/index.js');
jest.mock('../../../src/utils/logger.js');

import yahooFinance from 'yahoo-finance2';
import { redis } from '../../../src/db/index.js';
import { logger } from '../../../src/utils/logger.js';

describe('IndicesService', () => {
  let mockRedis;

  beforeEach(() => {
    // Setup Redis mock
    mockRedis = {
      get: jest.fn(),
      setex: jest.fn(),
      del: jest.fn(),
      status: 'ready'
    };
    redis.mockImplementation(() => mockRedis);
    Object.assign(redis, mockRedis);

    // Setup logger mock
    logger.info = jest.fn();
    logger.warn = jest.fn();
    logger.error = jest.fn();

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getIndices', () => {
    const mockQuoteData = {
      '^NSEI': {
        regularMarketPrice: 19650.25,
        regularMarketPreviousClose: 19588.50,
        regularMarketVolume: 245678900,
        longName: 'NIFTY 50'
      },
      '^BSESN': {
        regularMarketPrice: 65432.10,
        regularMarketPreviousClose: 65123.45,
        regularMarketVolume: 156789012,
        longName: 'S&P BSE SENSEX'
      },
      '^IXIC': {
        regularMarketPrice: 15234.56,
        regularMarketPreviousClose: 15156.78,
        regularMarketVolume: 987654321,
        longName: 'NASDAQ Composite'
      }
    };

    it('should fetch all indices successfully', async () => {
      // Mock Redis cache miss
      mockRedis.get.mockResolvedValue(null);
      
      // Mock Yahoo Finance responses
      yahooFinance.quote
        .mockResolvedValueOnce(mockQuoteData['^NSEI'])
        .mockResolvedValueOnce(mockQuoteData['^BSESN'])
        .mockResolvedValueOnce(mockQuoteData['^NSEBANK'])
        .mockResolvedValueOnce(mockQuoteData['^IXIC'])
        .mockResolvedValueOnce(mockQuoteData['^DJI'])
        .mockResolvedValueOnce(mockQuoteData['^GSPC']);

      const result = await getIndices();

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('fetchedAt');
      expect(result).toHaveProperty('stale', false);
      expect(result).toHaveProperty('cacheTTL', 30);
      expect(result.data).toHaveLength(6);

      // Verify first index data structure and calculations
      const nifty = result.data.find(index => index.symbol === '^NSEI');
      expect(nifty).toMatchObject({
        symbol: '^NSEI',
        name: 'NIFTY 50',
        last: 19650.25,
        previousClose: 19588.50,
        change: 61.75,
        percent: 0.32,
        volume: 245678900,
        exchange: 'NSE'
      });

      // Verify caching was called
      expect(mockRedis.setex).toHaveBeenCalledWith(
        'market:indices',
        30,
        expect.stringContaining('"data"')
      );
    });

    it('should return cached data when available and fresh', async () => {
      const cachedData = {
        data: [{
          symbol: '^NSEI',
          name: 'NIFTY 50',
          last: 19600.00,
          change: 50.00,
          percent: 0.26
        }],
        fetchedAt: new Date().toISOString(),
        stale: false,
        cacheTTL: 30
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(cachedData));

      const result = await getIndices();

      expect(result).toEqual(cachedData);
      expect(yahooFinance.quote).not.toHaveBeenCalled();
      expect(mockRedis.setex).not.toHaveBeenCalled();
    });

    it('should filter indices by exchange', async () => {
      mockRedis.get.mockResolvedValue(null);
      
      yahooFinance.quote
        .mockResolvedValueOnce(mockQuoteData['^NSEI'])
        .mockResolvedValueOnce(mockQuoteData['^BSESN']);

      const result = await getIndices({ exchange: 'NSE' });

      expect(result.data).toHaveLength(2); // Only NSE indices
      expect(yahooFinance.quote).toHaveBeenCalledTimes(2);
    });

    it('should handle missing previousClose gracefully', async () => {
      mockRedis.get.mockResolvedValue(null);
      
      const quoteWithoutPreviousClose = {
        regularMarketPrice: 19650.25,
        regularMarketVolume: 245678900,
        longName: 'NIFTY 50'
        // Missing regularMarketPreviousClose
      };

      yahooFinance.quote.mockResolvedValueOnce(quoteWithoutPreviousClose);

      const result = await getIndices({ symbols: ['^NSEI'] });

      expect(result.data).toHaveLength(1);
      const index = result.data[0];
      expect(index.change).toBe(0);
      expect(index.percent).toBe(0);
      expect(index.previousClose).toBe(19650.25); // Falls back to current price
    });

    it('should handle provider failure and return stale cache', async () => {
      const staleData = {
        data: [{
          symbol: '^NSEI',
          name: 'NIFTY 50',
          last: 19500.00,
          change: -50.00,
          percent: -0.26
        }],
        fetchedAt: new Date(Date.now() - 60000).toISOString(), // 1 minute old
        stale: false,
        cacheTTL: 30
      };

      mockRedis.get.mockResolvedValue(JSON.stringify(staleData));
      yahooFinance.quote.mockRejectedValue(new Error('Provider timeout'));

      const result = await getIndices({ symbols: ['^NSEI'] });

      expect(result.stale).toBe(true);
      expect(result.data).toEqual(staleData.data);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining('Returning stale cache'),
        expect.any(Object)
      );
    });

    it('should throw error when no cache available and provider fails', async () => {
      mockRedis.get.mockResolvedValue(null);
      yahooFinance.quote.mockRejectedValue(new Error('Network error'));

      await expect(getIndices({ symbols: ['^NSEI'] }))
        .rejects
        .toThrow('Failed to fetch indices: Network error');
    });

    it('should handle Redis unavailable gracefully', async () => {
      // Mock Redis as unavailable
      Object.assign(redis, { status: 'disconnected' });

      yahooFinance.quote.mockResolvedValueOnce(mockQuoteData['^NSEI']);

      const result = await getIndices({ symbols: ['^NSEI'] });

      expect(result.data).toHaveLength(1);
      expect(logger.warn).toHaveBeenCalledWith(
        'Redis not available for indices cache retrieval'
      );
    });

    it('should use custom cache TTL', async () => {
      mockRedis.get.mockResolvedValue(null);
      yahooFinance.quote.mockResolvedValueOnce(mockQuoteData['^NSEI']);

      const customTTL = 60;
      await getIndices({ symbols: ['^NSEI'], cacheTTL: customTTL });

      expect(mockRedis.setex).toHaveBeenCalledWith(
        'market:indices',
        customTTL,
        expect.any(String)
      );
    });
  });

  describe('getSupportedIndices', () => {
    it('should return all supported indices configuration', () => {
      const supportedIndices = getSupportedIndices();

      expect(supportedIndices).toHaveProperty('^NSEI');
      expect(supportedIndices).toHaveProperty('^BSESN');
      expect(supportedIndices).toHaveProperty('^NSEBANK');
      expect(supportedIndices).toHaveProperty('^IXIC');
      expect(supportedIndices).toHaveProperty('^DJI');
      expect(supportedIndices).toHaveProperty('^GSPC');

      expect(supportedIndices['^NSEI']).toEqual({
        name: 'NIFTY 50',
        exchange: 'NSE'
      });

      expect(supportedIndices['^IXIC']).toEqual({
        name: 'NASDAQ Composite',
        exchange: 'NASDAQ'
      });
    });
  });

  describe('clearIndicesCache', () => {
    it('should clear cache successfully when Redis is available', async () => {
      mockRedis.del.mockResolvedValue(1);

      const result = await clearIndicesCache();

      expect(result).toBe(true);
      expect(mockRedis.del).toHaveBeenCalledWith('market:indices');
      expect(logger.info).toHaveBeenCalledWith('Indices cache cleared successfully');
    });

    it('should return false when Redis is unavailable', async () => {
      Object.assign(redis, { status: 'disconnected' });

      const result = await clearIndicesCache();

      expect(result).toBe(false);
      expect(logger.warn).toHaveBeenCalledWith('Redis not available for cache clearing');
    });

    it('should handle Redis errors gracefully', async () => {
      mockRedis.del.mockRejectedValue(new Error('Redis error'));

      const result = await clearIndicesCache();

      expect(result).toBe(false);
      expect(logger.error).toHaveBeenCalledWith(
        'Error clearing indices cache',
        { error: 'Redis error' }
      );
    });
  });

  describe('Data normalization', () => {
    it('should handle different Yahoo Finance response formats', async () => {
      mockRedis.get.mockResolvedValue(null);

      // Test with alternative field names
      const alternativeQuote = {
        price: 19650.25,
        previousClose: 19588.50,
        volume: 245678900,
        shortName: 'NIFTY'
      };

      yahooFinance.quote.mockResolvedValueOnce(alternativeQuote);

      const result = await getIndices({ symbols: ['^NSEI'] });

      expect(result.data).toHaveLength(1);
      const index = result.data[0];
      expect(index.last).toBe(19650.25);
      expect(index.previousClose).toBe(19588.50);
      expect(index.change).toBe(61.75);
      expect(index.percent).toBeCloseTo(0.32, 2);
    });

    it('should calculate percentage correctly for various scenarios', async () => {
      mockRedis.get.mockResolvedValue(null);

      const testCases = [
        {
          current: 1000,
          previous: 900,
          expectedPercent: 11.11
        },
        {
          current: 900,
          previous: 1000,
          expectedPercent: -10.00
        },
        {
          current: 0,
          previous: 100,
          expectedPercent: -100.00
        }
      ];

      for (const testCase of testCases) {
        yahooFinance.quote.mockResolvedValueOnce({
          regularMarketPrice: testCase.current,
          regularMarketPreviousClose: testCase.previous,
          longName: 'Test Index'
        });

        const result = await getIndices({ symbols: ['^TEST'] });
        const index = result.data[0];
        
        expect(index.percent).toBeCloseTo(testCase.expectedPercent, 2);
      }
    });
  });
});
