# Top Movers Multi-Source Reconciliation System

## Overview

The Enhanced Top Movers system implements a sophisticated multi-source data reconciliation approach to ensure accuracy and reliability of Top 5 Gainers and Top 5 Losers data for the Indian stock market. This system addresses data inconsistencies across different market data providers through intelligent reconciliation algorithms.

## Features

### 🔧 Multi-Source Data Providers
- **Primary Source**: Yahoo Finance 2 API
- **Secondary Source**: Financial Modeling Prep (FMP) API
- **Reconciliation**: Intelligent ranking-based algorithm for data validation
- **Fallback**: Redis cache and provider switching for reliability

### 📊 Data Validation & Quality Metrics
- **Validation Scoring**: Real-time assessment of data consensus (0-1 scale)
- **Consensus Detection**: Individual stock-level agreement tracking
- **Quality Badges**: Visual indicators for data reliability
- **Alert System**: Configurable thresholds for validation failures

### 🚀 Enhanced API Capabilities
- **Provider Selection**: Choose specific providers or reconciled data
- **Flexible Parameters**: Customizable limits, exchanges, and data types
- **Backward Compatibility**: Maintains existing API contracts
- **Cache Management**: Intelligent TTL-based caching with manual clearing

## Architecture

### Data Flow
```
┌─────────────────┐    ┌────────────────┐    ┌──────────────────┐
│   Client UI     │    │  Market API    │    │  TopMovers       │
│                 │◄───┤  Controller    │◄───┤  Service         │
│ • ValidationBadge│    │                │    │                  │
│ • ConsensusInd. │    │ • Parameter    │    │ • Multi-source   │
│ • SourceInfo    │    │   Validation   │    │   Reconciliation │
└─────────────────┘    │ • Response     │    │ • Caching        │
                       │   Formatting   │    │ • Fallbacks      │
                       └────────────────┘    └──────────────────┘
                                                      │
                              ┌───────────────────────┼───────────────────────┐
                              │                       │                       │
                              ▼                       ▼                       ▼
                    ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
                    │  Yahoo Finance  │    │      FMP API    │    │  Redis Cache    │
                    │      API        │    │                 │    │                 │
                    │ • Primary Data  │    │ • Secondary     │    │ • Fallback      │
                    │ • Real-time     │    │   Validation    │    │ • Persistence   │
                    └─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Reconciliation Algorithm
1. **Data Fetching**: Parallel requests to Yahoo Finance and FMP
2. **Symbol Normalization**: Standardize ticker symbols (remove .NS/.BO prefixes)
3. **Ranking Calculation**: Weighted scoring based on percentage change
4. **Consensus Detection**: Identify overlapping stocks between sources
5. **Validation Scoring**: Calculate overall data reliability (≥60% threshold)
6. **Result Merging**: Rank-based averaging with consensus prioritization

## API Endpoints

### Enhanced Market API

#### GET `/api/v1/market/top-movers`
Retrieve top gainers and/or losers with multi-source validation.

**Parameters:**
- `type` (optional): `'gainers'`, `'losers'`, or `'both'` (default)
- `limit` (optional): Number of results (1-50, default: 5)
- `provider` (optional): `'primary'`, `'secondary'`, or `'reconciled'` (default)
- `exchange` (optional): `'NSE'` or `'BSE'` (default: NSE)

**Response:**
```json
{
  "statusCode": 200,
  "success": true,
  "message": {
    "gainers": [
      {
        "symbol": "RELIANCE",
        "name": "Reliance Industries Limited",
        "last": 2500.50,
        "change": 125.25,
        "percent": 5.27,
        "volume": 1250000,
        "exchange": "NSE",
        "source": "reconciled",
        "consensus": 0.85,
        "sources": ["yahoo", "fmp"]
      }
    ],
    "losers": [...],
    "validated": true,
    "validationScore": 0.8,
    "sourceList": ["yahoo", "fmp"],
    "fetchedAt": "2025-01-21T10:30:00.000Z",
    "limit": 5,
    "cacheTTL": 300
  }
}
```

#### GET `/api/v1/market/top-gainers`
Retrieve only top gainers.

#### GET `/api/v1/market/top-losers`
Retrieve only top losers.

#### DELETE `/api/v1/market/top-movers/cache`
Clear cached data and force fresh data fetch.

### Legacy Compatibility
The system maintains backward compatibility with existing endpoints:
- `/api/v1/stock/top-losers-gainers` (deprecated but functional)

## Configuration

### Environment Variables
```bash
# Data Provider Configuration
TOP_MOVERS_PROVIDERS=yahoo,fmp
YAHOO_FINANCE_ENABLED=true
FMP_API_KEY=your_fmp_api_key
FMP_ENABLED=true

# Validation & Alerting
VALIDATION_THRESHOLD=0.6
ALERT_WEBHOOK_URL=https://your-webhook-url
ALERT_ENABLED=true

# Caching
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=300

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=30
```

### Symbol Mapping
Symbol normalization is configured in `config/symbolMap.json`:
```json
{
  "exchanges": {
    "NSE": {
      "suffix": ".NS",
      "prefix": "NSE:"
    },
    "BSE": {
      "suffix": ".BO", 
      "prefix": "BSE:"
    }
  },
  "mappings": {
    "RELIANCE": "RELIANCE.NS",
    "TCS": "TCS.NS"
  }
}
```

## Frontend Integration

### Enhanced UI Components

#### Validation Badge
Displays data quality with color-coded indicators:
- 🟢 Green (80-100%): High quality, validated data
- 🟡 Yellow (60-79%): Medium quality, partial validation
- 🟠 Orange (40-59%): Low quality, reconciliation issues
- 🔴 Red (<40%): Poor quality, validation failed

#### Consensus Indicator
Shows individual stock consensus level:
- ● Green dot: High consensus (≥80%)
- ● Yellow dot: Medium consensus (60-79%)
- ● Orange dot: Low consensus (<60%)

#### Data Source Information
Displays:
- Active data sources (Yahoo + FMP)
- Last update timestamp
- Validation status and score
- Data reconciliation status

### React Hook Usage
```javascript
import { useGetTopGainersLosers } from '../hooks/stock.hook';

const MyComponent = () => {
  const { data, isLoading, error } = useGetTopGainersLosers({
    type: 'both',
    limit: 5,
    provider: 'reconciled',
    exchange: 'NSE'
  });

  return (
    <div>
      {data?.gainers?.map(stock => (
        <div key={stock.symbol}>
          {stock.symbol}: {stock.percent}%
          {data.validated && <span>✓</span>}
        </div>
      ))}
    </div>
  );
};
```

## Testing

### Test Coverage
- **Unit Tests**: Service methods, reconciliation logic, symbol mapping
- **Integration Tests**: API endpoints, error handling, rate limiting
- **Load Tests**: Concurrent requests, provider failures
- **Validation Tests**: Data quality, consensus detection

### Running Tests
```bash
# Run all tests
npm test

# Run specific test suites
npm test -- --testPathPattern=topMovers
npm test -- --testPathPattern=integration

# Run with coverage
npm run test:coverage
```

### Mock Data Testing
Mock data is automatically used when:
- API keys are not configured
- External providers are unavailable
- Test environment is detected

## Monitoring & Alerts

### Metrics Tracked
- **Provider Success Rates**: Individual API success/failure rates
- **Validation Scores**: Historical data quality trends  
- **Consensus Levels**: Stock-level agreement tracking
- **Cache Hit Rates**: Performance optimization metrics
- **Response Times**: API latency monitoring

### Alert Conditions
- Validation score drops below threshold (default: 60%)
- Provider failure rate exceeds 20%
- Cache misses exceed 80%
- Response time exceeds 5 seconds

### Dashboard Integration
Metrics can be exported to monitoring systems via:
- Prometheus metrics endpoint: `/metrics`
- Custom webhook alerts
- Log aggregation (JSON format)

## Troubleshooting

### Common Issues

#### No Data Returned
1. **Check API Keys**: Ensure FMP_API_KEY is configured
2. **Verify Network**: Test external API connectivity
3. **Review Logs**: Check for rate limiting or authentication errors
4. **Cache Status**: Verify Redis connectivity

#### Low Validation Scores
1. **Provider Mismatch**: Different data update frequencies
2. **Symbol Mapping**: Inconsistent ticker formats
3. **Market Hours**: Data availability varies by time
4. **Network Issues**: Intermittent provider connectivity

#### Performance Issues
1. **Redis Connection**: Ensure cache server is responsive
2. **Provider Timeouts**: Review API response times
3. **Concurrent Requests**: Check rate limiting configurations
4. **Memory Usage**: Monitor reconciliation algorithm performance

### Debug Mode
Enable debug logging:
```bash
DEBUG=topmovers* npm start
```

### Health Check
```bash
curl http://localhost:3000/api/v1/health
```

## Migration Guide

### From Legacy System
1. **API Endpoints**: Update frontend to use `/market/top-movers`
2. **Response Format**: Handle new validation metadata
3. **Configuration**: Add new environment variables
4. **Caching**: Leverage enhanced cache management
5. **Monitoring**: Integrate new metrics and alerts

### Rollback Plan
1. **Feature Flag**: Disable multi-source reconciliation
2. **Legacy Fallback**: Route to original Yahoo Finance only
3. **Cache Clear**: Remove reconciled data from cache
4. **Configuration Reset**: Revert to single-provider setup

## Security Considerations

### API Security
- Rate limiting per IP address
- Input validation and sanitization  
- SQL injection protection
- CORS configuration

### Data Privacy
- No personal data storage
- Market data only (public information)
- Secure API key management
- Encrypted Redis connections

## Performance Optimization

### Caching Strategy
- **L1 Cache**: In-memory service cache (30 seconds)
- **L2 Cache**: Redis distributed cache (5 minutes)
- **Background Jobs**: Proactive cache warming
- **Cache Invalidation**: Smart TTL and manual clearing

### Scaling Considerations
- **Horizontal Scaling**: Stateless service design
- **Load Balancing**: Multiple service instances
- **Database Optimization**: Indexed queries and connection pooling
- **CDN Integration**: Static asset optimization

## Future Enhancements

### Planned Features
1. **Additional Providers**: Integration with more market data sources
2. **Machine Learning**: Predictive validation scoring
3. **Real-time Updates**: WebSocket-based live data streaming
4. **Advanced Analytics**: Historical accuracy tracking
5. **Custom Alerts**: User-configurable notification preferences

### API Versioning
- **v1**: Current multi-source reconciliation
- **v2**: Planned ML-enhanced validation
- **Legacy**: Maintained for backward compatibility

---

**Last Updated**: January 21, 2025  
**Version**: 1.0.0  
**Author**: AI-Generated Trading SaaS System
