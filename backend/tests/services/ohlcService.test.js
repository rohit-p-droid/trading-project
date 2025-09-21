/**
 * OHLC Service Tests - Comprehensive testing for OHLC data and technical indicators
 * Purpose: Ensure OHLC service functions correctly with various scenarios
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import ohlcService from '../../src/services/market/ohlcService.js';

describe('OHLC Service', () => {
  let testData;

  beforeAll(async () => {
    // Setup test data
    console.log('Setting up OHLC Service tests...');
  });

  afterAll(async () => {
    // Cleanup
    console.log('OHLC Service tests completed');
  });

  describe('Basic OHLC Data Fetching', () => {
    it('should fetch OHLC data for a valid symbol', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', [], { period: '5d' });
      
      expect(result).toBeDefined();
      expect(result.symbol).toBe('AAPL');
      expect(result.interval).toBe('1d');
      expect(result.data).toBeInstanceOf(Array);
      expect(result.data.length).toBeGreaterThan(0);
      
      // Check data structure
      const firstCandle = result.data[0];
      expect(firstCandle).toHaveProperty('ts');
      expect(firstCandle).toHaveProperty('open');
      expect(firstCandle).toHaveProperty('high');
      expect(firstCandle).toHaveProperty('low');
      expect(firstCandle).toHaveProperty('close');
      expect(firstCandle).toHaveProperty('volume');
      
      // Verify data types
      expect(typeof firstCandle.ts).toBe('number');
      expect(typeof firstCandle.open).toBe('number');
      expect(typeof firstCandle.high).toBe('number');
      expect(typeof firstCandle.low).toBe('number');
      expect(typeof firstCandle.close).toBe('number');
      expect(typeof firstCandle.volume).toBe('number');
    }, 30000);

    it('should handle different time intervals', async () => {
      const intervals = ['1d', '1wk'];
      
      for (const interval of intervals) {
        const result = await ohlcService.getOHLC('AAPL', interval, [], { period: '1mo' });
        
        expect(result.interval).toBe(interval);
        expect(result.data).toBeInstanceOf(Array);
        expect(result.data.length).toBeGreaterThan(0);
      }
    }, 45000);

    it('should reject unsupported intervals', async () => {
      await expect(
        ohlcService.getOHLC('AAPL', 'invalid_interval', [])
      ).rejects.toThrow('Unsupported interval');
    });

    it('should handle invalid symbols gracefully', async () => {
      await expect(
        ohlcService.getOHLC('INVALID_SYMBOL_123', '1d', [], { period: '5d' })
      ).rejects.toThrow();
    }, 30000);
  });

  describe('Technical Indicators', () => {
    it('should calculate EMA indicator', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', ['ema:9'], { period: '1mo' });
      
      expect(result.indicators).toContain('ema:9');
      
      // Check if EMA values are added to the data
      const dataWithEMA = result.data.filter(candle => candle.ema !== undefined);
      expect(dataWithEMA.length).toBeGreaterThan(0);
      
      // Verify EMA values are numbers
      dataWithEMA.forEach(candle => {
        expect(typeof candle.ema).toBe('number');
        expect(candle.ema).toBeGreaterThan(0);
      });
    }, 30000);

    it('should calculate SMA indicator', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', ['sma:20'], { period: '1mo' });
      
      expect(result.indicators).toContain('sma:20');
      
      const dataWithSMA = result.data.filter(candle => candle.sma !== undefined);
      expect(dataWithSMA.length).toBeGreaterThan(0);
      
      dataWithSMA.forEach(candle => {
        expect(typeof candle.sma).toBe('number');
        expect(candle.sma).toBeGreaterThan(0);
      });
    }, 30000);

    it('should calculate RSI indicator', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', ['rsi:14'], { period: '1mo' });
      
      expect(result.indicators).toContain('rsi:14');
      
      const dataWithRSI = result.data.filter(candle => candle.rsi !== undefined);
      expect(dataWithRSI.length).toBeGreaterThan(0);
      
      dataWithRSI.forEach(candle => {
        expect(typeof candle.rsi).toBe('number');
        expect(candle.rsi).toBeGreaterThanOrEqual(0);
        expect(candle.rsi).toBeLessThanOrEqual(100);
      });
    }, 30000);

    it('should calculate Bollinger Bands', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', ['bb:20,2'], { period: '1mo' });
      
      expect(result.indicators).toContain('bb:20,2');
      
      const dataWithBB = result.data.filter(candle => candle.bb !== undefined);
      expect(dataWithBB.length).toBeGreaterThan(0);
      
      dataWithBB.forEach(candle => {
        expect(candle.bb).toHaveProperty('upper');
        expect(candle.bb).toHaveProperty('middle');
        expect(candle.bb).toHaveProperty('lower');
        
        expect(typeof candle.bb.upper).toBe('number');
        expect(typeof candle.bb.middle).toBe('number');
        expect(typeof candle.bb.lower).toBe('number');
        
        // Upper band should be higher than middle, middle higher than lower
        expect(candle.bb.upper).toBeGreaterThan(candle.bb.middle);
        expect(candle.bb.middle).toBeGreaterThan(candle.bb.lower);
      });
    }, 30000);

    it('should calculate MACD indicator', async () => {
      const result = await ohlcService.getOHLC('AAPL', '1d', ['macd:12,26,9'], { period: '1mo' });
      
      expect(result.indicators).toContain('macd:12,26,9');
      
      const dataWithMACD = result.data.filter(candle => candle.macd !== undefined);
      expect(dataWithMACD.length).toBeGreaterThan(0);
      
      dataWithMACD.forEach(candle => {
        expect(candle.macd).toHaveProperty('MACD');
        expect(candle.macd).toHaveProperty('signal');
        expect(candle.macd).toHaveProperty('histogram');
        
        expect(typeof candle.macd.MACD).toBe('number');
        expect(typeof candle.macd.signal).toBe('number');
        expect(typeof candle.macd.histogram).toBe('number');
      });
    }, 30000);

    it('should handle multiple indicators simultaneously', async () => {
      const indicators = ['ema:9', 'sma:20', 'rsi:14'];
      const result = await ohlcService.getOHLC('AAPL', '1d', indicators, { period: '1mo' });
      
      expect(result.indicators).toEqual(indicators);
      
      // Check that all indicators are present in the data
      const hasAllIndicators = result.data.some(candle => 
        candle.ema !== undefined && 
        candle.sma !== undefined && 
        candle.rsi !== undefined
      );
      
      expect(hasAllIndicators).toBe(true);
    }, 30000);
  });

  describe('Data Normalization', () => {
    it('should normalize OHLC data correctly', async () => {
      const mockRawData = [
        {
          date: new Date('2025-01-01'),
          open: '100.50',
          high: '105.25',
          low: '99.75',
          close: '104.00',
          volume: '1000000'
        }
      ];

      const normalized = ohlcService.normalizeOHLCData(mockRawData);
      
      expect(normalized).toHaveLength(1);
      expect(normalized[0]).toEqual({
        ts: new Date('2025-01-01').getTime(),
        open: 100.50,
        high: 105.25,
        low: 99.75,
        close: 104.00,
        volume: 1000000
      });
    });

    it('should sort data chronologically', async () => {
      const mockRawData = [
        {
          date: new Date('2025-01-03'),
          open: 102, high: 104, low: 101, close: 103, volume: 1000
        },
        {
          date: new Date('2025-01-01'),
          open: 100, high: 102, low: 99, close: 101, volume: 1000
        },
        {
          date: new Date('2025-01-02'),
          open: 101, high: 103, low: 100, close: 102, volume: 1000
        }
      ];

      const normalized = ohlcService.normalizeOHLCData(mockRawData);
      
      // Should be sorted by timestamp (ascending)
      expect(normalized[0].ts).toBeLessThan(normalized[1].ts);
      expect(normalized[1].ts).toBeLessThan(normalized[2].ts);
    });
  });

  describe('Supported Features', () => {
    it('should return supported intervals', () => {
      const intervals = ohlcService.getSupportedIntervals();
      
      expect(intervals).toBeInstanceOf(Array);
      expect(intervals).toContain('1m');
      expect(intervals).toContain('5m');
      expect(intervals).toContain('15m');
      expect(intervals).toContain('1h');
      expect(intervals).toContain('1d');
      expect(intervals).toContain('1wk');
    });

    it('should return supported indicators', () => {
      const indicators = ohlcService.getSupportedIndicators();
      
      expect(indicators).toBeInstanceOf(Array);
      expect(indicators.length).toBeGreaterThan(0);
      
      const indicatorKeys = indicators.map(ind => ind.key);
      expect(indicatorKeys).toContain('ema');
      expect(indicatorKeys).toContain('sma');
      expect(indicatorKeys).toContain('rsi');
      expect(indicatorKeys).toContain('macd');
      expect(indicatorKeys).toContain('bb');
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // This test would require mocking the Yahoo Finance API to simulate network errors
      // For now, we'll test with a known bad symbol
      await expect(
        ohlcService.getOHLC('NONEXISTENT', '1d', [], { period: '5d' })
      ).rejects.toThrow();
    }, 30000);

    it('should parse indicator strings correctly', () => {
      const testCases = [
        { input: 'ema:9', expected: { type: 'ema', params: { period: 9 } } },
        { input: 'sma:20', expected: { type: 'sma', params: { period: 20 } } },
        { input: 'rsi:14', expected: { type: 'rsi', params: { period: 14 } } },
        { input: 'macd:12,26,9', expected: { type: 'macd', params: { fast: 12, slow: 26, signal: 9 } } },
        { input: 'bb:20,2', expected: { type: 'bb', params: { period: 20, stddev: 2 } } }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = ohlcService.parseIndicatorString(input);
        expect(result).toEqual(expected);
      });
    });
  });

  describe('Performance', () => {
    it('should fetch and process data within reasonable time', async () => {
      const startTime = Date.now();
      
      await ohlcService.getOHLC('AAPL', '1d', ['ema:9', 'sma:20'], { period: '1mo' });
      
      const duration = Date.now() - startTime;
      
      // Should complete within 30 seconds
      expect(duration).toBeLessThan(30000);
    }, 35000);
  });
});
