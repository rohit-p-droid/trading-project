# Market Indices API Documentation

## Overview

The Market Indices API provides real-time and cached data for major stock market indices including NIFTY50, SENSEX, BANKNIFTY, NASDAQ, Dow Jones, and S&P500. The system features automatic data fetching every 30 seconds, Redis caching for performance, and WebSocket broadcasting for real-time updates.

## Features

- **Real-time Data**: 30-second refresh intervals with WebSocket broadcasting
- **High Performance**: Redis caching with configurable TTL (default 30 seconds)
- **Fault Tolerance**: Graceful degradation with stale cache fallback
- **Filtering**: Support for exchange and symbol-based filtering
- **Rate Limiting**: Built-in request throttling for API protection
- **Comprehensive Monitoring**: Detailed logging and error tracking

## Data Provider

**Primary**: Yahoo Finance 2 API
- High reliability and comprehensive coverage
- Real-time price data with volume information
- Support for major global indices

## Supported Indices

| Symbol | Name | Exchange | Region |
|--------|------|----------|--------|
| ^NSEI | NIFTY 50 | NSE | India |
| ^BSESN | S&P BSE SENSEX | BSE | India |
| ^NSEBANK | NIFTY BANK | NSE | India |
| ^IXIC | NASDAQ Composite | NASDAQ | USA |
| ^DJI | Dow Jones Industrial Average | NYSE | USA |
| ^GSPC | S&P 500 | NYSE | USA |

## API Endpoints

### 1. Get Market Indices

Retrieves current market indices data with optional filtering.

```http
GET /api/v1/market/indices
```

#### Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `exchange` | string | Filter by exchange (NSE, BSE, NASDAQ, NYSE) | `?exchange=NSE` |
| `symbols` | string | Comma-separated symbols | `?symbols=^NSEI,^IXIC` |
| `cacheTTL` | number | Custom cache TTL in seconds | `?cacheTTL=60` |

#### Response Format

```json
{
  "success": true,
  "message": "Indices data retrieved successfully",
  "data": {
    "indices": [
      {
        "symbol": "^NSEI",
        "name": "NIFTY 50",
        "last": 19650.25,
        "change": 61.75,
        "percent": 0.32,
        "previousClose": 19588.50,
        "volume": 245678900,
        "exchange": "NSE"
      }
    ],
    "fetchedAt": "2025-01-21T10:30:00.000Z",
    "stale": false,
    "cacheTTL": 30
  },
  "requestId": "req_12345",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

#### Error Responses

```json
{
  "success": false,
  "message": "Failed to fetch indices: Provider timeout",
  "error": {
    "code": "PROVIDER_ERROR",
    "details": "Yahoo Finance API timeout"
  },
  "requestId": "req_12346",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

### 2. Get Supported Indices

Returns configuration of all supported indices.

```http
GET /api/v1/market/indices/supported
```

#### Response Format

```json
{
  "success": true,
  "message": "Supported indices retrieved successfully",
  "data": {
    "indices": {
      "^NSEI": {
        "name": "NIFTY 50",
        "exchange": "NSE"
      },
      "^BSESN": {
        "name": "S&P BSE SENSEX",
        "exchange": "BSE"
      }
    },
    "count": 6
  },
  "requestId": "req_12347",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

### 3. Clear Indices Cache

Clears the Redis cache for indices data (Admin endpoint).

```http
DELETE /api/v1/market/indices/cache
```

#### Response Format

```json
{
  "success": true,
  "message": "Indices cache cleared successfully",
  "requestId": "req_12348",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

## WebSocket Integration

### Real-time Updates

The system broadcasts indices updates every 30 seconds via WebSocket.

#### Channel: `indices:live`

```javascript
// Client connection
import { io } from 'socket.io-client';

const socket = io('ws://localhost:3000');

// Subscribe to indices updates
socket.on('indices:live', (data) => {
  console.log('Indices update:', data);
});

// Handle connection events
socket.on('connect', () => {
  console.log('Connected to WebSocket');
});

socket.on('disconnect', () => {
  console.log('Disconnected from WebSocket');
});
```

#### WebSocket Message Format

```json
{
  "type": "indices_update",
  "data": {
    "indices": [...],
    "fetchedAt": "2025-01-21T10:30:00.000Z",
    "stale": false,
    "cacheTTL": 30
  },
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

## Caching Strategy

### Redis Configuration

- **Cache Key**: `market:indices`
- **Default TTL**: 30 seconds
- **Stale Fallback**: Up to 5 minutes old data during provider failures

### Cache Behavior

1. **Cache Hit**: Return cached data immediately
2. **Cache Miss**: Fetch from provider, cache result, return data
3. **Provider Error**: Return stale cache if available
4. **No Cache + Error**: Return error response

## Background Jobs

### Fetch Indices Job

Automated job using BullMQ that runs every 30 seconds.

#### Job Configuration

```javascript
{
  repeat: {
    pattern: '*/30 * * * * *' // Every 30 seconds
  },
  removeOnComplete: 100,
  removeOnFail: 50,
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 5000
  }
}
```

#### Job Process

1. Fetch indices data from service
2. Update progress to 25%
3. Validate and normalize data
4. Update progress to 75%
5. Publish to WebSocket channel
6. Update progress to 100%
7. Log execution metrics

## Rate Limiting

### Default Limits

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Burst Limit**: 10 requests per minute

### Rate Limit Response

```json
{
  "success": false,
  "message": "Too many requests, please try again later",
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "retryAfter": 300
  }
}
```

## Error Handling

### Error Types

| Code | Description | Resolution |
|------|-------------|------------|
| `PROVIDER_ERROR` | Yahoo Finance API failure | Automatic retry with fallback |
| `CACHE_ERROR` | Redis connection issue | Continue without cache |
| `VALIDATION_ERROR` | Invalid request parameters | Fix request format |
| `RATE_LIMIT_EXCEEDED` | Too many requests | Wait and retry |

### Graceful Degradation

1. **Provider Failure**: Use stale cache data
2. **Cache Failure**: Direct provider calls
3. **WebSocket Failure**: Log error, continue job
4. **Partial Data**: Return available indices

## Performance Considerations

### Optimization Strategies

- **Caching**: Redis with appropriate TTL
- **Connection Pooling**: Reuse HTTP connections
- **Batch Processing**: Single job for all indices
- **Error Recovery**: Exponential backoff

### Monitoring Metrics

- **Response Time**: API endpoint latency
- **Cache Hit Rate**: Redis cache effectiveness
- **Job Success Rate**: Background job reliability
- **WebSocket Connections**: Real-time client count

## Example Usage

### Basic Fetch

```javascript
// Fetch all indices
const response = await fetch('/api/v1/market/indices');
const data = await response.json();

console.log('Current indices:', data.data.indices);
```

### Filtered Request

```javascript
// Fetch only Indian indices
const response = await fetch('/api/v1/market/indices?exchange=NSE');
const data = await response.json();

const indianIndices = data.data.indices;
```

### Real-time Integration

```javascript
import { io } from 'socket.io-client';

class IndicesTracker {
  constructor() {
    this.socket = io();
    this.setupListeners();
  }

  setupListeners() {
    this.socket.on('indices:live', (update) => {
      this.updateUI(update.data.indices);
    });

    this.socket.on('connect', () => {
      console.log('Real-time connection established');
    });
  }

  updateUI(indices) {
    indices.forEach(index => {
      const element = document.getElementById(index.symbol);
      if (element) {
        element.textContent = `${index.name}: ${index.last} (${index.change > 0 ? '+' : ''}${index.change})`;
        element.className = index.change >= 0 ? 'positive' : 'negative';
      }
    });
  }
}

new IndicesTracker();
```

## Troubleshooting

### Common Issues

1. **Stale Data Warning**
   - **Cause**: Provider timeout, using cache fallback
   - **Solution**: Monitor provider status, check logs

2. **WebSocket Connection Failed**
   - **Cause**: Network issues, server restart
   - **Solution**: Implement reconnection logic

3. **High Response Times**
   - **Cause**: Cache miss, provider delays
   - **Solution**: Check Redis status, monitor provider

### Debug Endpoints

```bash
# Check cache status
curl -X GET "http://localhost:3000/api/v1/market/indices/supported"

# Clear cache for testing
curl -X DELETE "http://localhost:3000/api/v1/market/indices/cache"

# Test with custom TTL
curl -X GET "http://localhost:3000/api/v1/market/indices?cacheTTL=10"
```

## Security

### API Protection

- **CORS**: Configured for web client access
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Joi schema validation
- **Request Logging**: Comprehensive audit trail

### Best Practices

- Use environment variables for sensitive config
- Implement proper error handling
- Monitor for unusual request patterns
- Regular security updates for dependencies

## Deployment Notes

### Environment Variables

```bash
# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_TTL_INDICES=30

# WebSocket Configuration
WEBSOCKET_ENABLED=true
WEBSOCKET_CORS_ORIGIN=http://localhost:5173

# Job Configuration
BULLMQ_CONCURRENCY=1
INDICES_FETCH_INTERVAL=30
```

### Health Checks

```bash
# API Health
curl -X GET "http://localhost:3000/health"

# Cache Health
curl -X GET "http://localhost:3000/api/v1/market/indices/supported"

# WebSocket Health
wscat -c ws://localhost:3000
```
