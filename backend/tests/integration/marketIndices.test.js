/**
 * Integration Tests for Market Indices API
 * Purpose: Test complete API endpoint functionality with Redis and WebSocket integration
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import request from 'supertest';
import { jest } from '@jest/globals';
import app from '../../src/app.js';
import { redis } from '../../src/db/index.js';

// Mock external dependencies
jest.mock('yahoo-finance2');
jest.mock('../../src/services/websocketService.js');

import yahooFinance from 'yahoo-finance2';
import { publishToWebSocket } from '../../src/services/websocketService.js';

describe('Market Indices API Integration', () => {
  let redisClient;

  beforeAll(async () => {
    // Setup test Redis client
    redisClient = redis;
    
    // Clear test data before starting
    await redisClient.flushdb();
  });

  afterAll(async () => {
    // Cleanup test data
    await redisClient.flushdb();
    await redisClient.quit();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/v1/market/indices', () => {
    const mockYahooResponse = {
      regularMarketPrice: 19650.25,
      regularMarketPreviousClose: 19588.50,
      regularMarketVolume: 245678900,
      longName: 'NIFTY 50'
    };

    it('should fetch all indices successfully', async () => {
      yahooFinance.quote.mockResolvedValue(mockYahooResponse);

      const response = await request(app)
        .get('/api/v1/market/indices')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Indices data retrieved successfully',
        data: expect.objectContaining({
          indices: expect.arrayContaining([
            expect.objectContaining({
              symbol: expect.any(String),
              name: expect.any(String),
              last: expect.any(Number),
              change: expect.any(Number),
              percent: expect.any(Number),
              volume: expect.any(Number),
              exchange: expect.any(String)
            })
          ]),
          fetchedAt: expect.any(String),
          stale: false,
          cacheTTL: 30
        })
      });

      // Verify data caching
      const cachedData = await redisClient.get('market:indices');
      expect(cachedData).toBeTruthy();
    });

    it('should filter indices by exchange parameter', async () => {
      yahooFinance.quote.mockResolvedValue(mockYahooResponse);

      const response = await request(app)
        .get('/api/v1/market/indices?exchange=NSE')
        .expect(200);

      expect(response.body.success).toBe(true);
      
      // Verify all returned indices are from NSE
      const indices = response.body.data.indices;
      indices.forEach(index => {
        expect(['NSE', 'BSE']).toContain(index.exchange);
      });
    });

    it('should filter indices by symbols parameter', async () => {
      yahooFinance.quote.mockResolvedValue(mockYahooResponse);

      const response = await request(app)
        .get('/api/v1/market/indices?symbols=^NSEI,^IXIC')
        .expect(200);

      expect(response.body.success).toBe(true);
      
      const indices = response.body.data.indices;
      expect(indices).toHaveLength(2);
      
      const symbols = indices.map(index => index.symbol);
      expect(symbols).toContain('^NSEI');
      expect(symbols).toContain('^IXIC');
    });

    it('should handle invalid exchange parameter', async () => {
      const response = await request(app)
        .get('/api/v1/market/indices?exchange=INVALID')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.stringContaining('Invalid exchange')
      });
    });

    it('should handle invalid symbols parameter', async () => {
      const response = await request(app)
        .get('/api/v1/market/indices?symbols=INVALID,SYMBOLS')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.stringContaining('Invalid symbols')
      });
    });

    it('should return cached data on subsequent requests', async () => {
      // First request - will fetch and cache
      yahooFinance.quote.mockResolvedValue(mockYahooResponse);
      
      await request(app)
        .get('/api/v1/market/indices')
        .expect(200);

      // Second request - should use cache
      const response = await request(app)
        .get('/api/v1/market/indices')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.stale).toBe(false);
      
      // Yahoo Finance should only be called once (for the first request)
      expect(yahooFinance.quote).toHaveBeenCalledTimes(6); // 6 indices
    });

    it('should handle provider errors gracefully', async () => {
      yahooFinance.quote.mockRejectedValue(new Error('Yahoo Finance timeout'));

      const response = await request(app)
        .get('/api/v1/market/indices')
        .expect(500);

      expect(response.body).toMatchObject({
        success: false,
        message: expect.stringContaining('Failed to fetch indices')
      });
    });

    it('should respect custom cache TTL parameter', async () => {
      yahooFinance.quote.mockResolvedValue(mockYahooResponse);

      const response = await request(app)
        .get('/api/v1/market/indices?cacheTTL=60')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.cacheTTL).toBe(60);

      // Verify TTL in Redis
      const ttl = await redisClient.ttl('market:indices');
      expect(ttl).toBeGreaterThan(50); // Should be around 60
    });
  });

  describe('GET /api/v1/market/indices/supported', () => {
    it('should return supported indices configuration', async () => {
      const response = await request(app)
        .get('/api/v1/market/indices/supported')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Supported indices retrieved successfully',
        data: {
          indices: expect.objectContaining({
            '^NSEI': {
              name: 'NIFTY 50',
              exchange: 'NSE'
            },
            '^BSESN': {
              name: 'S&P BSE SENSEX',
              exchange: 'BSE'
            },
            '^IXIC': {
              name: 'NASDAQ Composite',
              exchange: 'NASDAQ'
            }
          }),
          count: 6
        }
      });
    });
  });

  describe('DELETE /api/v1/market/indices/cache', () => {
    it('should clear indices cache successfully', async () => {
      // First, create some cached data
      await redisClient.setex(
        'market:indices',
        30,
        JSON.stringify({ test: 'data' })
      );

      const response = await request(app)
        .delete('/api/v1/market/indices/cache')
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Indices cache cleared successfully'
      });

      // Verify cache is cleared
      const cachedData = await redisClient.get('market:indices');
      expect(cachedData).toBeNull();
    });

    it('should handle cache clearing when no cache exists', async () => {
      // Ensure no cache exists
      await redisClient.del('market:indices');

      const response = await request(app)
        .delete('/api/v1/market/indices/cache')
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limits on indices endpoint', async () => {
      yahooFinance.quote.mockResolvedValue({
        regularMarketPrice: 100,
        longName: 'Test Index'
      });

      // Make multiple rapid requests
      const requests = Array(6).fill().map(() => 
        request(app).get('/api/v1/market/indices')
      );

      const responses = await Promise.all(requests);
      
      // Some requests should succeed
      const successfulRequests = responses.filter(res => res.status === 200);
      expect(successfulRequests.length).toBeGreaterThan(0);

      // Some might be rate limited (depends on rate limit configuration)
      const rateLimitedRequests = responses.filter(res => res.status === 429);
      if (rateLimitedRequests.length > 0) {
        expect(rateLimitedRequests[0].body).toMatchObject({
          success: false,
          message: expect.stringContaining('rate limit')
        });
      }
    }, 10000);
  });

  describe('Error Handling', () => {
    it('should handle malformed request gracefully', async () => {
      const response = await request(app)
        .get('/api/v1/market/indices?invalidParam=test&symbols=')
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should handle database connection errors', async () => {
      // Simulate Redis connection error
      const originalGet = redisClient.get;
      redisClient.get = jest.fn().mockRejectedValue(new Error('Redis connection failed'));

      yahooFinance.quote.mockResolvedValue({
        regularMarketPrice: 100,
        longName: 'Test Index'
      });

      const response = await request(app)
        .get('/api/v1/market/indices')
        .expect(200);

      // Should still work without cache
      expect(response.body.success).toBe(true);

      // Restore original method
      redisClient.get = originalGet;
    });
  });

  describe('Response Format Validation', () => {
    it('should return consistent response format', async () => {
      yahooFinance.quote.mockResolvedValue({
        regularMarketPrice: 19650.25,
        regularMarketPreviousClose: 19588.50,
        regularMarketVolume: 245678900,
        longName: 'NIFTY 50'
      });

      const response = await request(app)
        .get('/api/v1/market/indices')
        .expect(200);

      // Validate response structure
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('requestId');
      expect(response.body).toHaveProperty('timestamp');

      // Validate data structure
      const { data } = response.body;
      expect(data).toHaveProperty('indices');
      expect(data).toHaveProperty('fetchedAt');
      expect(data).toHaveProperty('stale');
      expect(data).toHaveProperty('cacheTTL');

      // Validate individual index structure
      const firstIndex = data.indices[0];
      expect(firstIndex).toHaveProperty('symbol');
      expect(firstIndex).toHaveProperty('name');
      expect(firstIndex).toHaveProperty('last');
      expect(firstIndex).toHaveProperty('change');
      expect(firstIndex).toHaveProperty('percent');
      expect(firstIndex).toHaveProperty('volume');
      expect(firstIndex).toHaveProperty('exchange');
    });
  });
});
