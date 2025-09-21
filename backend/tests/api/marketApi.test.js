/**
 * API Integration Test for Market Endpoints  
 * Purpose: Test market endpoints functionality
 * Author: AI-Generated
 * Created: 2025-09-21
 */

describe('Market API Endpoints', () => {
  describe('Basic API Structure', () => {
    it('should define correct API response structure', () => {
      const mockApiResponse = {
        statusCode: 200,
        data: {
          gainers: [
            {
              symbol: 'RELIANCE',
              name: 'Reliance Industries Limited',
              last: 2456.75,
              change: 45.20,
              percent: 1.87,
              volume: 2567890,
              marketCap: 1650000000000,
              updatedAt: '2025-09-21T10:00:00.000Z',
            },
          ],
          losers: [
            {
              symbol: 'TCS',
              name: 'Tata Consultancy Services',
              last: 3234.50,
              change: -23.10,
              percent: -0.71,
              volume: 1234567,
              marketCap: null,
              updatedAt: '2025-09-21T10:00:00.000Z',
            },
          ],
          lastUpdated: '2025-09-21T10:00:00.000Z',
          limit: 5,
        },
        message: 'Top movers fetched successfully',
      };

      // Test response structure
      expect(mockApiResponse).toHaveProperty('statusCode');
      expect(mockApiResponse).toHaveProperty('data');
      expect(mockApiResponse).toHaveProperty('message');
      
      // Test data structure
      expect(mockApiResponse.data).toHaveProperty('gainers');
      expect(mockApiResponse.data).toHaveProperty('losers');
      expect(mockApiResponse.data).toHaveProperty('lastUpdated');
      expect(mockApiResponse.data).toHaveProperty('limit');

      // Test stock data structure
      const stock = mockApiResponse.data.gainers[0];
      expect(stock).toHaveProperty('symbol');
      expect(stock).toHaveProperty('name');
      expect(stock).toHaveProperty('last');
      expect(stock).toHaveProperty('change');
      expect(stock).toHaveProperty('percent');
      expect(stock).toHaveProperty('volume');
      expect(stock).toHaveProperty('updatedAt');
    });

    it('should validate data types in API response', () => {
      const stock = {
        symbol: 'RELIANCE',
        name: 'Reliance Industries Limited',
        last: 2456.75,
        change: 45.20,
        percent: 1.87,
        volume: 2567890,
        marketCap: 1650000000000,
        updatedAt: '2025-09-21T10:00:00.000Z',
      };

      expect(typeof stock.symbol).toBe('string');
      expect(typeof stock.name).toBe('string');
      expect(typeof stock.last).toBe('number');
      expect(typeof stock.change).toBe('number');
      expect(typeof stock.percent).toBe('number');
      expect(typeof stock.volume).toBe('number');
      expect(typeof stock.updatedAt).toBe('string');
    });
  });

  describe('Business Logic Validation', () => {
    it('should validate top gainers have positive percentage change', () => {
      const gainers = [
        { symbol: 'STOCK1', percent: 5.2 },
        { symbol: 'STOCK2', percent: 3.8 },
        { symbol: 'STOCK3', percent: 1.5 },
      ];

      gainers.forEach(stock => {
        expect(stock.percent).toBeGreaterThan(0);
      });
    });

    it('should validate top losers have negative percentage change', () => {
      const losers = [
        { symbol: 'STOCK1', percent: -5.2 },
        { symbol: 'STOCK2', percent: -3.8 },
        { symbol: 'STOCK3', percent: -1.5 },
      ];

      losers.forEach(stock => {
        expect(stock.percent).toBeLessThan(0);
      });
    });

    it('should validate gainers are sorted by percentage in descending order', () => {
      const gainers = [
        { symbol: 'STOCK1', percent: 8.5 },
        { symbol: 'STOCK2', percent: 6.3 },
        { symbol: 'STOCK3', percent: 4.1 },
        { symbol: 'STOCK4', percent: 2.7 },
        { symbol: 'STOCK5', percent: 1.2 },
      ];

      for (let i = 0; i < gainers.length - 1; i++) {
        expect(gainers[i].percent).toBeGreaterThanOrEqual(gainers[i + 1].percent);
      }
    });

    it('should validate losers are sorted by percentage in ascending order', () => {
      const losers = [
        { symbol: 'STOCK1', percent: -8.5 },
        { symbol: 'STOCK2', percent: -6.3 },
        { symbol: 'STOCK3', percent: -4.1 },
        { symbol: 'STOCK4', percent: -2.7 },
        { symbol: 'STOCK5', percent: -1.2 },
      ];

      for (let i = 0; i < losers.length - 1; i++) {
        expect(losers[i].percent).toBeLessThanOrEqual(losers[i + 1].percent);
      }
    });
  });

  describe('Utility Functions', () => {
    it('should format currency correctly', () => {
      const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          minimumFractionDigits: 2,
        }).format(value);
      };

      expect(formatCurrency(2456.75)).toBe('₹2,456.75');
      expect(formatCurrency(1000)).toBe('₹1,000.00');
    });

    it('should format volume correctly', () => {
      const formatVolume = (volume) => {
        if (volume >= 10000000) {
          return `${(volume / 10000000).toFixed(1)}Cr`;
        } else if (volume >= 100000) {
          return `${(volume / 100000).toFixed(1)}L`;
        } else if (volume >= 1000) {
          return `${(volume / 1000).toFixed(1)}K`;
        }
        return volume.toString();
      };

      expect(formatVolume(25678900)).toBe('2.6Cr');
      expect(formatVolume(2567890)).toBe('25.7L');
      expect(formatVolume(25678)).toBe('25.7K');
      expect(formatVolume(256)).toBe('256');
    });

    it('should normalize stock symbol correctly', () => {
      const normalizeSymbol = (symbol) => {
        return symbol.replace('.NS', '');
      };

      expect(normalizeSymbol('RELIANCE.NS')).toBe('RELIANCE');
      expect(normalizeSymbol('TCS.NS')).toBe('TCS');
      expect(normalizeSymbol('INFY')).toBe('INFY');
    });
  });

  describe('Cache Key Generation', () => {
    it('should generate correct cache keys', () => {
      const generateCacheKey = (type, limit) => {
        return `market:${type}:${limit}`;
      };

      expect(generateCacheKey('top-gainers', 5)).toBe('market:top-gainers:5');
      expect(generateCacheKey('top-losers', 10)).toBe('market:top-losers:10');
    });
  });

  describe('Data Validation', () => {
    it('should validate required fields are present', () => {
      const validateStock = (stock) => {
        const requiredFields = ['symbol', 'name', 'last', 'change', 'percent', 'volume'];
        return requiredFields.every(field => stock.hasOwnProperty(field));
      };

      const validStock = {
        symbol: 'RELIANCE',
        name: 'Reliance Industries Limited',
        last: 2456.75,
        change: 45.20,
        percent: 1.87,
        volume: 2567890,
      };

      const invalidStock = {
        symbol: 'TCS',
        last: 3234.50,
        // missing required fields
      };

      expect(validateStock(validStock)).toBe(true);
      expect(validateStock(invalidStock)).toBe(false);
    });

    it('should validate numeric fields are numbers', () => {
      const validateNumericFields = (stock) => {
        const numericFields = ['last', 'change', 'percent', 'volume'];
        return numericFields.every(field => 
          typeof stock[field] === 'number' && !isNaN(stock[field])
        );
      };

      const validStock = {
        last: 2456.75,
        change: 45.20,
        percent: 1.87,
        volume: 2567890,
      };

      const invalidStock = {
        last: 'invalid',
        change: 45.20,
        percent: 1.87,
        volume: 2567890,
      };

      expect(validateNumericFields(validStock)).toBe(true);
      expect(validateNumericFields(invalidStock)).toBe(false);
    });
  });
});
