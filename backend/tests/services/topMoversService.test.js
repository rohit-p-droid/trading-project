/**
 * Unit tests for Top Movers Service
 * Purpose: Test top movers functionality with mocks
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import TopMoversService from '../../src/services/market/topMoversService.js';
import redisClient from '../../src/db/redis.js';
import yahooFinance from 'yahoo-finance2';

// Mock dependencies
jest.mock('../../src/db/redis.js');
jest.mock('yahoo-finance2');
jest.mock('../../src/utils/logger.js', () => ({
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

describe('TopMoversService', () => {
  let topMoversService;

  beforeEach(() => {
    topMoversService = new TopMoversService();
    jest.clearAllMocks();
  });

  describe('normalizeStockData', () => {
    it('should normalize stock data correctly', () => {
      const mockQuote = {
        symbol: 'RELIANCE.NS',
        shortName: 'Reliance Industries Ltd',
        regularMarketPrice: 2456.75,
        regularMarketChange: 45.20,
        regularMarketChangePercent: 1.87,
        regularMarketVolume: 2567890,
        marketCap: 1650000000000,
      };

      const result = topMoversService.normalizeStockData(mockQuote);

      expect(result).toEqual({
        symbol: 'RELIANCE',
        name: 'Reliance Industries Ltd',
        last: 2456.75,
        change: 45.20,
        percent: 1.87,
        volume: 2567890,
        marketCap: 1650000000000,
        updatedAt: expect.any(String),
      });
    });

    it('should handle missing data gracefully', () => {
      const mockQuote = {
        symbol: 'UNKNOWN.NS',
        regularMarketPrice: 100,
      };

      const result = topMoversService.normalizeStockData(mockQuote);

      expect(result).toEqual({
        symbol: 'UNKNOWN',
        name: 'UNKNOWN',
        last: 100,
        change: 0,
        percent: 0,
        volume: 0,
        marketCap: null,
        updatedAt: expect.any(String),
      });
    });
  });

  describe('fetchQuotesForSymbols', () => {
    it('should fetch and normalize quotes successfully', async () => {
      const mockQuotes = [
        {
          symbol: 'RELIANCE.NS',
          shortName: 'Reliance Industries Ltd',
          regularMarketPrice: 2456.75,
          regularMarketChange: 45.20,
          regularMarketChangePercent: 1.87,
          regularMarketVolume: 2567890,
        },
        {
          symbol: 'TCS.NS',
          shortName: 'Tata Consultancy Services',
          regularMarketPrice: 3234.50,
          regularMarketChange: -23.10,
          regularMarketChangePercent: -0.71,
          regularMarketVolume: 1234567,
        },
      ];

      yahooFinance.quote.mockResolvedValue(mockQuotes);

      const symbols = ['RELIANCE.NS', 'TCS.NS'];
      const result = await topMoversService.fetchQuotesForSymbols(symbols);

      expect(yahooFinance.quote).toHaveBeenCalledWith(symbols, {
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

      expect(result).toHaveLength(2);
      expect(result[0].symbol).toBe('RELIANCE');
      expect(result[1].symbol).toBe('TCS');
    });

    it('should handle API errors', async () => {
      yahooFinance.quote.mockRejectedValue(new Error('API Error'));

      const symbols = ['RELIANCE.NS'];
      
      await expect(topMoversService.fetchQuotesForSymbols(symbols))
        .rejects.toThrow('API Error');
    });

    it('should filter out stocks with zero price', async () => {
      const mockQuotes = [
        {
          symbol: 'VALID.NS',
          regularMarketPrice: 100,
          regularMarketChange: 5,
          regularMarketChangePercent: 5,
        },
        {
          symbol: 'INVALID.NS',
          regularMarketPrice: 0,
          regularMarketChange: 0,
          regularMarketChangePercent: 0,
        },
      ];

      yahooFinance.quote.mockResolvedValue(mockQuotes);

      const result = await topMoversService.fetchQuotesForSymbols(['VALID.NS', 'INVALID.NS']);

      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('VALID');
    });
  });

  describe('fetchTopGainers', () => {
    it('should return cached gainers if available', async () => {
      const cachedGainers = [
        { symbol: 'RELIANCE', percent: 5.5 },
        { symbol: 'TCS', percent: 3.2 },
      ];

      redisClient.get.mockResolvedValue(cachedGainers);

      const result = await topMoversService.fetchTopGainers(5);

      expect(redisClient.get).toHaveBeenCalledWith('market:top-gainers:5');
      expect(result).toEqual(cachedGainers);
    });

    it('should fetch fresh data when cache is empty', async () => {
      redisClient.get.mockResolvedValue(null);

      const mockQuotes = [
        {
          symbol: 'GAINER1.NS',
          shortName: 'Top Gainer 1',
          regularMarketPrice: 100,
          regularMarketChange: 8,
          regularMarketChangePercent: 8.7,
          regularMarketVolume: 1000000,
        },
        {
          symbol: 'GAINER2.NS',
          shortName: 'Top Gainer 2',
          regularMarketPrice: 200,
          regularMarketChange: 10,
          regularMarketChangePercent: 5.2,
          regularMarketVolume: 2000000,
        },
        {
          symbol: 'LOSER1.NS',
          shortName: 'Top Loser 1',
          regularMarketPrice: 150,
          regularMarketChange: -5,
          regularMarketChangePercent: -3.2,
          regularMarketVolume: 1500000,
        },
      ];

      yahooFinance.quote.mockResolvedValue(mockQuotes);
      redisClient.set.mockResolvedValue(true);

      const result = await topMoversService.fetchTopGainers(2);

      expect(yahooFinance.quote).toHaveBeenCalled();
      expect(redisClient.set).toHaveBeenCalledWith(
        'market:top-gainers:2',
        expect.any(Array),
        60
      );

      expect(result).toHaveLength(2);
      expect(result[0].symbol).toBe('GAINER1');
      expect(result[1].symbol).toBe('GAINER2');
      expect(result[0].percent).toBeGreaterThan(result[1].percent);
    });

    it('should handle fetch errors', async () => {
      redisClient.get.mockResolvedValue(null);
      yahooFinance.quote.mockRejectedValue(new Error('Network error'));

      await expect(topMoversService.fetchTopGainers(5))
        .rejects.toThrow('Failed to fetch top gainers: Network error');
    });
  });

  describe('fetchTopLosers', () => {
    it('should return cached losers if available', async () => {
      const cachedLosers = [
        { symbol: 'LOSER1', percent: -5.5 },
        { symbol: 'LOSER2', percent: -3.2 },
      ];

      redisClient.get.mockResolvedValue(cachedLosers);

      const result = await topMoversService.fetchTopLosers(5);

      expect(redisClient.get).toHaveBeenCalledWith('market:top-losers:5');
      expect(result).toEqual(cachedLosers);
    });

    it('should fetch fresh data and sort by lowest percentage', async () => {
      redisClient.get.mockResolvedValue(null);

      const mockQuotes = [
        {
          symbol: 'LOSER1.NS',
          shortName: 'Top Loser 1',
          regularMarketPrice: 100,
          regularMarketChange: -8,
          regularMarketChangePercent: -7.4,
          regularMarketVolume: 1000000,
        },
        {
          symbol: 'LOSER2.NS',
          shortName: 'Top Loser 2',
          regularMarketPrice: 200,
          regularMarketChange: -5,
          regularMarketChangePercent: -2.4,
          regularMarketVolume: 2000000,
        },
        {
          symbol: 'GAINER1.NS',
          shortName: 'Top Gainer 1',
          regularMarketPrice: 150,
          regularMarketChange: 5,
          regularMarketChangePercent: 3.4,
          regularMarketVolume: 1500000,
        },
      ];

      yahooFinance.quote.mockResolvedValue(mockQuotes);
      redisClient.set.mockResolvedValue(true);

      const result = await topMoversService.fetchTopLosers(2);

      expect(result).toHaveLength(2);
      expect(result[0].symbol).toBe('LOSER1');
      expect(result[1].symbol).toBe('LOSER2');
      expect(result[0].percent).toBeLessThan(result[1].percent);
      expect(result[0].percent).toBe(-7.4);
    });
  });

  describe('fetchTopMovers', () => {
    it('should fetch both gainers and losers', async () => {
      const mockGainers = [{ symbol: 'GAINER1', percent: 5.5 }];
      const mockLosers = [{ symbol: 'LOSER1', percent: -3.2 }];

      jest.spyOn(topMoversService, 'fetchTopGainers').mockResolvedValue(mockGainers);
      jest.spyOn(topMoversService, 'fetchTopLosers').mockResolvedValue(mockLosers);

      const result = await topMoversService.fetchTopMovers(5);

      expect(result).toEqual({
        gainers: mockGainers,
        losers: mockLosers,
        lastUpdated: expect.any(String),
        limit: 5,
      });
    });

    it('should handle errors from sub-methods', async () => {
      jest.spyOn(topMoversService, 'fetchTopGainers').mockRejectedValue(new Error('Gainer error'));

      await expect(topMoversService.fetchTopMovers(5))
        .rejects.toThrow('Gainer error');
    });
  });

  describe('clearCache', () => {
    it('should clear all cache keys', async () => {
      redisClient.del.mockResolvedValue(true);

      await topMoversService.clearCache();

      expect(redisClient.del).toHaveBeenCalledTimes(4);
      expect(redisClient.del).toHaveBeenCalledWith('market:top-gainers:5');
      expect(redisClient.del).toHaveBeenCalledWith('market:top-losers:5');
      expect(redisClient.del).toHaveBeenCalledWith('market:top-gainers:10');
      expect(redisClient.del).toHaveBeenCalledWith('market:top-losers:10');
    });

    it('should handle cache clearing errors gracefully', async () => {
      redisClient.del.mockRejectedValue(new Error('Redis error'));

      // Should not throw
      await expect(topMoversService.clearCache()).resolves.not.toThrow();
    });
  });
});
