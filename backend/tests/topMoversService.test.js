/**
 * Top Movers Service Tests - Comprehensive test suite with multi-source reconciliation
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { jest } from '@jest/globals';
import nock from 'nock';
import TopMoversService from '../src/services/market/topMoversService.js';
import redisClient from '../src/db/redis.js';

// Mock dependencies
jest.mock('../src/db/redis.js');
jest.mock('../src/utils/logger.js', () => ({
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  }
}));

// Mock yahoo-finance2
jest.mock('yahoo-finance2', () => ({
  quote: jest.fn()
}));

import yahooFinance from 'yahoo-finance2';

describe('TopMoversService - Enhanced Multi-Source', () => {
  let topMoversService;

  beforeEach(() => {
    topMoversService = new TopMoversService();
    jest.clearAllMocks();
    nock.cleanAll();
    
    // Mock Redis methods
    redisClient.get.mockResolvedValue(null);
    redisClient.set.mockResolvedValue('OK');
  });

  afterEach(() => {
    nock.cleanAll();
  });

  describe('fetchFromYahoo', () => {
    it('should fetch and normalize Yahoo Finance data for gainers', async () => {
      const mockYahooData = {
        'RELIANCE.NS': {
          symbol: 'RELIANCE.NS',
          shortName: 'Reliance Industries',
          regularMarketPrice: 2500,
          regularMarketPreviousClose: 2400,
          regularMarketVolume: 1000000
        },
        'TCS.NS': {
          symbol: 'TCS.NS',
          shortName: 'Tata Consultancy Services',
          regularMarketPrice: 3600,
          regularMarketPreviousClose: 3500,
          regularMarketVolume: 500000
        }
      };

      yahooFinance.quote.mockResolvedValue(mockYahooData);

      const result = await topMoversService.fetchFromYahoo('gainers', 2);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        symbol: 'TCS',
        name: 'Tata Consultancy Services',
        last: 3600,
        previousClose: 3500,
        change: 100,
        percent: 2.86,
        exchange: 'NSE',
        source: 'yahoo'
      });
      expect(result[0]).toHaveProperty('ts');
    });

    it('should handle Yahoo Finance API errors gracefully', async () => {
      yahooFinance.quote.mockRejectedValue(new Error('Yahoo API Error'));

      await expect(topMoversService.fetchFromYahoo('gainers', 5))
        .rejects.toThrow('Yahoo API Error');
      
      expect(topMoversService.metricsCounts.failures).toBe(1);
    });

    it('should filter out invalid data (missing prices)', async () => {
      const mockYahooData = {
        'VALID.NS': {
          symbol: 'VALID.NS',
          shortName: 'Valid Stock',
          regularMarketPrice: 100,
          regularMarketPreviousClose: 95,
          regularMarketVolume: 1000
        },
        'INVALID.NS': {
          symbol: 'INVALID.NS',
          shortName: 'Invalid Stock',
          regularMarketPrice: null,
          regularMarketPreviousClose: null,
          regularMarketVolume: 1000
        }
      };

      yahooFinance.quote.mockResolvedValue(mockYahooData);

      const result = await topMoversService.fetchFromYahoo('gainers', 5);

      expect(result).toHaveLength(1);
      expect(result[0].symbol).toBe('VALID');
    });
  });

  describe('fetchFromFmp', () => {
    beforeEach(() => {
      topMoversService.fmpApiKey = 'test-api-key';
    });

    it('should fetch and normalize FMP data for gainers', async () => {
      const mockFmpData = [
        {
          symbol: 'ADANIENT.NS',
          name: 'ADANI ENTERPRISES LIMITED',
          price: 2500,
          change: 100,
          changesPercentage: 4.17,
          volume: 1000000
        },
        {
          symbol: 'RELIANCE.NS',
          name: 'Reliance Industries',
          price: 2400,
          change: 50,
          changesPercentage: 2.13,
          volume: 800000
        }
      ];

      nock('https://financialmodelingprep.com')
        .get('/api/v3/stock_market/gainers')
        .query({ apikey: 'test-api-key' })
        .reply(200, mockFmpData);

      const result = await topMoversService.fetchFromFmp('gainers', 2);

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        symbol: 'ADANIENT',
        name: 'ADANI ENTERPRISES LIMITED',
        last: 2500,
        percent: 4.17,
        exchange: 'NSE',
        source: 'fmp'
      });
    });

    it('should use mock data when API key is not configured', async () => {
      topMoversService.fmpApiKey = 'demo';

      const result = await topMoversService.fetchFromFmp('gainers', 3);

      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject({
        symbol: 'ADANIENT',
        source: 'fmp',
        exchange: 'NSE'
      });
    });

    it('should fallback to mock data when FMP API fails', async () => {
      nock('https://financialmodelingprep.com')
        .get('/api/v3/stock_market/gainers')
        .query({ apikey: 'test-api-key' })
        .reply(500, 'Internal Server Error');

      const result = await topMoversService.fetchFromFmp('gainers', 2);

      expect(result).toHaveLength(2);
      expect(result[0].source).toBe('fmp');
      expect(topMoversService.metricsCounts.failures).toBe(1);
    });
  });

  describe('reconcileTopMovers', () => {
    it('should reconcile perfectly matching lists', async () => {
      const primaryList = [
        { symbol: 'STOCK1', percent: 5.0, source: 'yahoo' },
        { symbol: 'STOCK2', percent: 4.0, source: 'yahoo' },
        { symbol: 'STOCK3', percent: 3.0, source: 'yahoo' }
      ];

      const secondaryList = [
        { symbol: 'STOCK1', percent: 4.8, source: 'fmp' },
        { symbol: 'STOCK2', percent: 3.9, source: 'fmp' },
        { symbol: 'STOCK3', percent: 2.9, source: 'fmp' }
      ];

      const result = topMoversService.reconcileTopMovers(primaryList, secondaryList, 3);

      expect(result).toHaveLength(3);
      expect(result[0].consensus).toBe(true);
      expect(result[0].sources).toHaveLength(2);
      expect(result[0].reconciled).toBe(true);
    });

    it('should handle partial overlap between sources', async () => {
      const primaryList = [
        { symbol: 'COMMON1', percent: 5.0, source: 'yahoo' },
        { symbol: 'COMMON2', percent: 4.0, source: 'yahoo' },
        { symbol: 'YAHOO_ONLY', percent: 3.0, source: 'yahoo' }
      ];

      const secondaryList = [
        { symbol: 'COMMON1', percent: 4.8, source: 'fmp' },
        { symbol: 'COMMON2', percent: 3.9, source: 'fmp' },
        { symbol: 'FMP_ONLY', percent: 3.5, source: 'fmp' }
      ];

      const result = topMoversService.reconcileTopMovers(primaryList, secondaryList, 3);

      expect(result).toHaveLength(3);
      
      // Check consensus for common stocks
      const common1 = result.find(stock => stock.symbol === 'COMMON1');
      const common2 = result.find(stock => stock.symbol === 'COMMON2');
      
      expect(common1.consensus).toBe(true);
      expect(common2.consensus).toBe(true);
      expect(common1.sources).toHaveLength(2);
    });

    it('should handle completely different lists', async () => {
      const primaryList = [
        { symbol: 'YAHOO1', percent: 5.0, source: 'yahoo' },
        { symbol: 'YAHOO2', percent: 4.0, source: 'yahoo' }
      ];

      const secondaryList = [
        { symbol: 'FMP1', percent: 4.5, source: 'fmp' },
        { symbol: 'FMP2', percent: 3.5, source: 'fmp' }
      ];

      const result = topMoversService.reconcileTopMovers(primaryList, secondaryList, 2);

      expect(result).toHaveLength(2);
      expect(result.every(stock => !stock.consensus)).toBe(true);
      expect(topMoversService.metricsCounts.mismatches).toBe(1);
    });

    it('should handle error gracefully and return primary list', async () => {
      const primaryList = [
        { symbol: 'STOCK1', percent: 5.0, source: 'yahoo' }
      ];

      // Simulate error by passing invalid data
      const result = topMoversService.reconcileTopMovers(primaryList, null, 1);

      expect(result).toHaveLength(1);
      expect(result[0].reconciled).toBe(false);
      expect(result[0].consensus).toBe(false);
    });
  });

  describe('getTopMovers', () => {
    beforeEach(() => {
      jest.spyOn(topMoversService, 'fetchFromYahoo').mockResolvedValue([
        { symbol: 'YAHOO1', percent: 5.0, source: 'yahoo' },
        { symbol: 'COMMON', percent: 4.0, source: 'yahoo' }
      ]);

      jest.spyOn(topMoversService, 'fetchFromFmp').mockResolvedValue([
        { symbol: 'FMP1', percent: 4.5, source: 'fmp' },
        { symbol: 'COMMON', percent: 3.9, source: 'fmp' }
      ]);
    });

    it('should return cached data when available', async () => {
      const cachedData = {
        data: [{ symbol: 'CACHED', percent: 3.0 }],
        fetchedAt: new Date().toISOString(),
        validated: true,
        validationScore: 1
      };

      redisClient.get.mockResolvedValue(cachedData);

      const result = await topMoversService.getTopMovers({ limit: 5, type: 'gainers' });

      expect(result.fromCache).toBe(true);
      expect(result.data).toEqual(cachedData.data);
      expect(topMoversService.fetchFromYahoo).not.toHaveBeenCalled();
    });

    it('should use primary provider only when specified', async () => {
      const result = await topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers', 
        provider: 'primary' 
      });

      expect(topMoversService.fetchFromYahoo).toHaveBeenCalledWith('gainers', 2);
      expect(topMoversService.fetchFromFmp).not.toHaveBeenCalled();
      expect(result.sourceList).toEqual(['yahoo']);
      expect(result.validated).toBe(true);
    });

    it('should use secondary provider only when specified', async () => {
      const result = await topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers', 
        provider: 'secondary' 
      });

      expect(topMoversService.fetchFromFmp).toHaveBeenCalledWith('gainers', 2);
      expect(topMoversService.fetchFromYahoo).not.toHaveBeenCalled();
      expect(result.sourceList).toEqual(['fmp']);
    });

    it('should reconcile data from both providers by default', async () => {
      jest.spyOn(topMoversService, 'reconcileTopMovers').mockReturnValue([
        { symbol: 'RECONCILED', percent: 4.0, consensus: true, sources: [] }
      ]);

      const result = await topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers' 
      });

      expect(topMoversService.fetchFromYahoo).toHaveBeenCalled();
      expect(topMoversService.fetchFromFmp).toHaveBeenCalled();
      expect(topMoversService.reconcileTopMovers).toHaveBeenCalled();
      expect(result.sourceList).toEqual(['yahoo', 'fmp']);
    });

    it('should handle primary provider failure gracefully', async () => {
      topMoversService.fetchFromYahoo.mockRejectedValue(new Error('Yahoo failed'));

      const result = await topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers' 
      });

      expect(result.validated).toBe(false);
      expect(result.validationScore).toBe(0);
      expect(result.sourceList).toEqual(['fmp']);
    });

    it('should handle both providers failing with fallback to cache', async () => {
      topMoversService.fetchFromYahoo.mockRejectedValue(new Error('Yahoo failed'));
      topMoversService.fetchFromFmp.mockRejectedValue(new Error('FMP failed'));

      const fallbackData = {
        data: [{ symbol: 'FALLBACK', percent: 2.0 }],
        validated: false
      };

      redisClient.get.mockResolvedValueOnce(null) // First call for main cache
                    .mockResolvedValueOnce(fallbackData); // Second call for fallback

      const result = await topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers' 
      });

      expect(result.fromCache).toBe(true);
      expect(result.stale).toBe(true);
    });

    it('should throw error when all providers fail and no cache available', async () => {
      topMoversService.fetchFromYahoo.mockRejectedValue(new Error('Yahoo failed'));
      topMoversService.fetchFromFmp.mockRejectedValue(new Error('FMP failed'));
      redisClient.get.mockResolvedValue(null);

      await expect(topMoversService.getTopMovers({ 
        limit: 2, 
        type: 'gainers' 
      })).rejects.toThrow('All providers failed and no cached data available');
    });

    it('should cache successful results', async () => {
      await topMoversService.getTopMovers({ limit: 2, type: 'gainers' });

      expect(redisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('market:top-movers:nse:gainers:2:reconciled'),
        expect.any(Object),
        60
      );
    });

    it('should validate data correctly based on consensus count', async () => {
      jest.spyOn(topMoversService, 'reconcileTopMovers').mockReturnValue([
        { symbol: 'STOCK1', consensus: true },
        { symbol: 'STOCK2', consensus: true },
        { symbol: 'STOCK3', consensus: true },
        { symbol: 'STOCK4', consensus: false },
        { symbol: 'STOCK5', consensus: false }
      ]);

      const result = await topMoversService.getTopMovers({ limit: 5, type: 'gainers' });

      expect(result.validated).toBe(true); // >= 3 consensus
      expect(result.validationScore).toBe(3);
    });
  });

  describe('Legacy Methods', () => {
    it('should maintain backward compatibility with fetchTopMovers', async () => {
      jest.spyOn(topMoversService, 'getTopMovers')
        .mockResolvedValueOnce({ 
          data: [{ symbol: 'GAINER1' }], 
          fetchedAt: new Date().toISOString(),
          validated: true,
          validationScore: 1
        })
        .mockResolvedValueOnce({ 
          data: [{ symbol: 'LOSER1' }], 
          fetchedAt: new Date().toISOString(),
          validated: true,
          validationScore: 1
        });

      const result = await topMoversService.fetchTopMovers(1);

      expect(result).toMatchObject({
        gainers: [{ symbol: 'GAINER1' }],
        losers: [{ symbol: 'LOSER1' }],
        limit: 1,
        validated: true,
        validationScore: {
          gainers: 1,
          losers: 1
        }
      });
      expect(result).toHaveProperty('lastUpdated');
    });

    it('should maintain backward compatibility with fetchTopGainers', async () => {
      jest.spyOn(topMoversService, 'getTopMovers').mockResolvedValue({ 
        data: [{ symbol: 'GAINER1' }] 
      });

      const result = await topMoversService.fetchTopGainers(1);

      expect(result).toEqual([{ symbol: 'GAINER1' }]);
      expect(topMoversService.getTopMovers).toHaveBeenCalledWith({ 
        limit: 1, 
        type: 'gainers' 
      });
    });

    it('should maintain backward compatibility with fetchTopLosers', async () => {
      jest.spyOn(topMoversService, 'getTopMovers').mockResolvedValue({ 
        data: [{ symbol: 'LOSER1' }] 
      });

      const result = await topMoversService.fetchTopLosers(1);

      expect(result).toEqual([{ symbol: 'LOSER1' }]);
      expect(topMoversService.getTopMovers).toHaveBeenCalledWith({ 
        limit: 1, 
        type: 'losers' 
      });
    });
  });

  describe('Symbol Mapping', () => {
    it('should load and use symbol mapping correctly', async () => {
      await topMoversService.loadSymbolMap();

      expect(topMoversService.symbolMap).toBeDefined();
      expect(topMoversService.symbolMap.nse).toBeDefined();
    });

    it('should normalize symbols correctly', async () => {
      await topMoversService.loadSymbolMap();

      expect(topMoversService.normalizeSymbol('NSE:RELIANCE')).toBe('RELIANCE.NS');
      expect(topMoversService.normalizeSymbol('RELIANCE')).toBe('RELIANCE.NS');
      expect(topMoversService.normalizeSymbol('RELIANCE.NS')).toBe('RELIANCE.NS');
    });
  });

  describe('Error Handling & Metrics', () => {
    it('should increment failure metrics on provider errors', async () => {
      topMoversService.fetchFromYahoo.mockRejectedValue(new Error('Test error'));

      try {
        await topMoversService.fetchFromYahoo('gainers', 5);
      } catch (error) {
        // Expected to throw
      }

      expect(topMoversService.metricsCounts.failures).toBeGreaterThan(0);
    });

    it('should track mismatch metrics when consensus is low', () => {
      const primaryList = [{ symbol: 'A', source: 'yahoo' }];
      const secondaryList = [{ symbol: 'B', source: 'fmp' }];

      topMoversService.reconcileTopMovers(primaryList, secondaryList, 5);

      expect(topMoversService.metricsCounts.mismatches).toBeGreaterThan(0);
    });
  });
});
