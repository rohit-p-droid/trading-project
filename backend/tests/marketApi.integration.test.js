/**
 * Market API Integration Tests - Top Movers Endpoint
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { jest } from '@jest/globals';
import request from 'supertest';
import nock from 'nock';
import { app } from '../src/app.js';
import redisClient from '../src/db/redis.js';

// Mock dependencies
jest.mock('../src/db/redis.js');
jest.mock('../src/utils/logger.js', () => ({
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
  createRequestLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  }))
}));

jest.mock('yahoo-finance2', () => ({
  quote: jest.fn()
}));

import yahooFinance from 'yahoo-finance2';

describe('Market API - /api/v1/market/top-movers Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    nock.cleanAll();
    
    // Mock Redis
    redisClient.get.mockResolvedValue(null);
    redisClient.set.mockResolvedValue('OK');
    redisClient.isConnected.mockReturnValue(false); // Simulate Redis unavailable for testing
  });

  afterEach(() => {
    nock.cleanAll();
  });

  describe('GET /api/v1/market/top-movers', () => {
    beforeEach(() => {
      // Mock Yahoo Finance response
      yahooFinance.quote.mockResolvedValue({
        'RELIANCE.NS': {
          symbol: 'RELIANCE.NS',
          shortName: 'Reliance Industries Limited',
          regularMarketPrice: 2500,
          regularMarketPreviousClose: 2400,
          regularMarketVolume: 1000000
        },
        'TCS.NS': {
          symbol: 'TCS.NS',
          shortName: 'Tata Consultancy Services Limited',
          regularMarketPrice: 3600,
          regularMarketPreviousClose: 3500,
          regularMarketVolume: 500000
        },
        'HCLTECH.NS': {
          symbol: 'HCLTECH.NS',
          shortName: 'HCL Technologies Limited',
          regularMarketPrice: 1400,
          regularMarketPreviousClose: 1450,
          regularMarketVolume: 800000
        },
        'WIPRO.NS': {
          symbol: 'WIPRO.NS',
          shortName: 'Wipro Limited',
          regularMarketPrice: 400,
          regularMarketPreviousClose: 420,
          regularMarketVolume: 600000
        }
      });

      // Mock FMP API responses
      nock('https://financialmodelingprep.com')
        .get('/api/v3/stock_market/gainers')
        .query(true)
        .reply(200, [
          {
            symbol: 'RELIANCE.NS',
            name: 'Reliance Industries Limited',
            price: 2500,
            change: 100,
            changesPercentage: 4.17,
            volume: 1000000
          }
        ]);

      nock('https://financialmodelingprep.com')
        .get('/api/v3/stock_market/losers')
        .query(true)
        .reply(200, [
          {
            symbol: 'HCLTECH.NS',
            name: 'HCL Technologies Limited',
            price: 1400,
            change: -50,
            changesPercentage: -3.45,
            volume: 800000
          }
        ]);
    });

    it('should return both gainers and losers by default', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers')
        .expect(200);

      expect(response.body).toMatchObject({
        statusCode: 200,
        success: true,
        message: expect.objectContaining({
          gainers: expect.arrayContaining([
            expect.objectContaining({
              symbol: expect.any(String),
              name: expect.any(String),
              last: expect.any(Number),
              change: expect.any(Number),
              percent: expect.any(Number),
              volume: expect.any(Number)
            })
          ]),
          losers: expect.arrayContaining([
            expect.objectContaining({
              symbol: expect.any(String),
              name: expect.any(String),
              last: expect.any(Number),
              change: expect.any(Number),
              percent: expect.any(Number),
              volume: expect.any(Number)
            })
          ])
        })
      });

      expect(response.body.message).toHaveProperty('lastUpdated');
      expect(response.body.message).toHaveProperty('limit');
    });

    it('should return only gainers when type=gainers', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers&limit=3')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message).toHaveProperty('gainers');
      expect(response.body.message.gainers).toBeInstanceOf(Array);
      expect(response.body.message.gainers.length).toBeLessThanOrEqual(3);
      expect(response.body.message).toHaveProperty('validated');
      expect(response.body.message).toHaveProperty('validationScore');
      expect(response.body.message).toHaveProperty('sourceList');
    });

    it('should return only losers when type=losers', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=losers&limit=2')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message).toHaveProperty('losers');
      expect(response.body.message.losers).toBeInstanceOf(Array);
      expect(response.body.message.losers.length).toBeLessThanOrEqual(2);
      expect(response.body.message).toHaveProperty('validated');
      expect(response.body.message).toHaveProperty('validationScore');
      expect(response.body.message).toHaveProperty('sourceList');
    });

    it('should support provider parameter for primary source only', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers&provider=primary&limit=2')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message.sourceList).toEqual(['yahoo']);
      expect(response.body.message.validated).toBe(true);
    });

    it('should support provider parameter for secondary source only', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers&provider=secondary&limit=2')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message.sourceList).toEqual(['fmp']);
    });

    it('should support reconciled provider (default)', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers&provider=reconciled&limit=2')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message.sourceList).toEqual(expect.arrayContaining(['yahoo', 'fmp']));
    });

    it('should validate query parameters correctly', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?limit=100') // Exceeds max of 50
        .expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toContain('Invalid parameters');
    });

    it('should validate type parameter correctly', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=invalid')
        .expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toContain('Invalid parameters');
    });

    it('should validate provider parameter correctly', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?provider=invalid')
        .expect(400);

      expect(response.body.statusCode).toBe(400);
      expect(response.body.message).toContain('Invalid parameters');
    });

    it('should handle service errors gracefully', async () => {
      yahooFinance.quote.mockRejectedValue(new Error('Service unavailable'));

      // Mock FMP to also fail
      nock.cleanAll();
      nock('https://financialmodelingprep.com')
        .get(/.*/)
        .reply(500, 'Server Error');

      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers')
        .expect(500);

      expect(response.body.statusCode).toBe(500);
      expect(response.body).toHaveProperty('error');
    });

    it('should include request ID in headers', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers')
        .expect(200);

      expect(response.headers).toHaveProperty('x-request-id');
    });

    it('should apply rate limiting', async () => {
      // Make multiple rapid requests to test rate limiting
      const requests = Array(35).fill().map(() => // Exceeds limit of 30
        request(app).get('/api/v1/market/top-movers')
      );

      const responses = await Promise.allSettled(requests);
      
      // At least one request should be rate limited
      const rateLimited = responses.some(result => 
        result.value?.status === 429
      );
      
      expect(rateLimited).toBe(true);
    });

    it('should return cached data when available', async () => {
      const cachedData = {
        data: [{
          symbol: 'CACHED',
          name: 'Cached Stock',
          last: 100,
          change: 5,
          percent: 5.0,
          volume: 1000,
          exchange: 'NSE',
          source: 'yahoo'
        }],
        fetchedAt: new Date().toISOString(),
        validated: true,
        validationScore: 1,
        sourceList: ['yahoo'],
        cacheTTL: 60
      };

      redisClient.get.mockResolvedValue(cachedData);

      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers')
        .expect(200);

      expect(response.body.message.gainers[0].symbol).toBe('CACHED');
    });

    it('should handle different exchange parameters', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?exchange=NSE&type=gainers')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
    });

    it('should return metadata about data quality', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers')
        .expect(200);

      expect(response.body.message).toHaveProperty('validated');
      expect(response.body.message).toHaveProperty('validationScore');
      expect(response.body.message).toHaveProperty('sourceList');
      expect(response.body.message).toHaveProperty('fetchedAt');
      expect(response.body.message).toHaveProperty('cacheTTL');
    });

    it('should include consensus information for reconciled data', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers&provider=reconciled')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      
      if (response.body.message.gainers.length > 0) {
        const firstStock = response.body.message.gainers[0];
        expect(firstStock).toHaveProperty('consensus');
        expect(firstStock).toHaveProperty('sources');
      }
    });

    it('should handle missing previousClose gracefully', async () => {
      yahooFinance.quote.mockResolvedValue({
        'INVALID.NS': {
          symbol: 'INVALID.NS',
          shortName: 'Invalid Stock',
          regularMarketPrice: 100,
          regularMarketPreviousClose: null, // Missing previousClose
          regularMarketVolume: 1000
        }
      });

      const response = await request(app)
        .get('/api/v1/market/top-movers?type=gainers')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      // Should exclude stocks with missing data
    });
  });

  describe('GET /api/v1/market/top-gainers', () => {
    it('should return only top gainers', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-gainers?limit=3')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message).toHaveProperty('gainers');
      expect(response.body.message.gainers.length).toBeLessThanOrEqual(3);
    });
  });

  describe('GET /api/v1/market/top-losers', () => {
    it('should return only top losers', async () => {
      const response = await request(app)
        .get('/api/v1/market/top-losers?limit=3')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message).toHaveProperty('losers');
      expect(response.body.message.losers.length).toBeLessThanOrEqual(3);
    });
  });

  describe('DELETE /api/v1/market/top-movers/cache', () => {
    it('should clear cache successfully', async () => {
      const response = await request(app)
        .delete('/api/v1/market/top-movers/cache')
        .expect(200);

      expect(response.body.statusCode).toBe(200);
      expect(response.body.message).toContain('cleared');
    });
  });
});
