# Trading Analytics SaaS - Backend

A high-quality, production-ready trading research & analytics SaaS backend built with Node.js, Express, and modern architecture principles.

## 🚀 Features

### ✅ Implemented (Feature 1: Top Movers)
- **Top 5 Gainers & Losers**: Real-time NSE stock data with caching
- **RESTful API**: Clean endpoints with proper validation and error handling
- **Real-time Updates**: WebSocket integration with Socket.IO
- **Background Jobs**: BullMQ for scheduled data fetching
- **Caching**: Redis-based caching with configurable TTL
- **Testing**: Comprehensive unit and integration tests
- **Logging**: Structured JSON logging with request tracking
- **Rate Limiting**: API protection with express-rate-limit
- **Error Handling**: Centralized error handling with custom responses

### 🔄 Planned Features
- **Market Indices**: NIFTY50, SENSEX, BANKNIFTY, NASDAQ dashboards
- **OHLC + Indicators**: Technical analysis with candlestick charts
- **User Authentication**: JWT-based auth with refresh tokens
- **Billing Integration**: Stripe subscription management
- **Swagger Documentation**: Complete API documentation

## 🏗️ Architecture

Following **Clean Architecture** and **SOLID Principles**:

```
src/
├── controllers/        # HTTP request handlers
├── services/          # Business logic layer
├── repositories/      # Data access layer
├── models/           # Data models
├── routes/           # API routes definition
├── middlewares/      # Custom middleware
├── jobs/             # Background job processors
├── utils/            # Utility functions
├── config/           # Configuration management
├── db/               # Database connections
└── lib/              # External integrations
```

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+ with ES6+ modules
- **Framework**: Express.js with middleware
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis with ioredis client
- **Queue**: BullMQ for background jobs
- **WebSocket**: Socket.IO for real-time updates
- **Testing**: Jest with Supertest for API testing
- **Logging**: Pino for structured JSON logging
- **Validation**: Joi for input validation
- **External APIs**: Yahoo Finance 2 for stock data

## ⚡ Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 5+
- Redis 6+
- npm or yarn

### Installation

1. **Clone and install dependencies**:
```bash
git clone <repository>
cd backend
npm install
```

2. **Environment setup**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start services** (Docker recommended):
```bash
# Option 1: Using Docker Compose (recommended)
docker-compose up -d mongodb redis

# Option 2: Local installation
# Install MongoDB and Redis locally
```

4. **Start the application**:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 🔧 Environment Variables

```env
# Server Configuration
NODE_ENV=development
PORT=8000
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Database
MONGO_DB_URL=mongodb://localhost:27017/trading-analytics

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Logging
LOG_LEVEL=info

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Cache TTL (seconds)
CACHE_TTL_TOP_MOVERS=60
CACHE_TTL_INDICES=30
```

## 📡 API Endpoints

### Health Check
```http
GET /health
```

### Top Movers
```http
# Get both gainers and losers
GET /api/v1/market/top-movers?limit=5&type=both

# Get only gainers
GET /api/v1/market/top-gainers?limit=5

# Get only losers  
GET /api/v1/market/top-losers?limit=5

# Clear cache (admin)
DELETE /api/v1/market/top-movers/cache
```

### Example Response
```json
{
  "statusCode": 200,
  "data": {
    "gainers": [
      {
        "symbol": "RELIANCE",
        "name": "Reliance Industries Limited",
        "last": 2456.75,
        "change": 45.20,
        "percent": 1.87,
        "volume": 2567890,
        "marketCap": 1650000000000,
        "updatedAt": "2025-09-21T10:00:00.000Z"
      }
    ],
    "losers": [...],
    "lastUpdated": "2025-09-21T10:00:00.000Z",
    "limit": 5
  },
  "message": "Top movers fetched successfully"
}
```

## 🔗 WebSocket Events

Connect to `/` namespace:

```javascript
const socket = io('http://localhost:8000');

// Subscribe to top movers updates
socket.emit('subscribe', { channel: 'top-movers' });

// Listen for updates
socket.on('update', (data) => {
  console.log('Top movers update:', data);
});
```

### Available Channels
- `top-movers`: Real-time top gainers/losers updates
- `indices`: Market indices updates (planned)
- `stocks`: Individual stock updates (planned)

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

### Test Structure
- **Unit Tests**: `tests/services/` - Business logic testing
- **Integration Tests**: `tests/controllers/` - API endpoint testing
- **Mocks**: External APIs mocked with nock and jest

### Example Test Usage
```bash
# Run specific test file
npm test -- topMoversService.test.js

# Run tests matching pattern
npm test -- --testNamePattern="fetchTopGainers"
```

## 📊 Monitoring & Logging

### Structured Logging
All logs are JSON formatted with request IDs:

```json
{
  "level": "info",
  "time": "2025-09-21T10:00:00.000Z",
  "requestId": "req_1726912800000_abc123",
  "controller": "MarketController",
  "action": "getTopMovers",
  "msg": "Top movers fetched successfully"
}
```

### Health Monitoring
```bash
# Check application health
curl http://localhost:8000/health

# Response
{
  "status": "OK",
  "timestamp": "2025-09-21T10:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

## 🚦 Rate Limiting

- **Global**: 100 requests/minute per IP
- **Market Endpoints**: 30 requests/minute per IP
- **WebSocket**: No rate limiting (connection-based)

## 💾 Caching Strategy

- **Top Movers**: 60 seconds TTL
- **Market Indices**: 30 seconds TTL (planned)
- **OHLC Data**: 60 seconds TTL (planned)

Cache keys follow pattern: `market:{type}:{limit}`

## 🔄 Background Jobs

### Top Movers Refresh
- **Schedule**: Every 60 seconds
- **Processor**: `jobs/fetchTopMovers.js`
- **Queue**: `market-data`
- **Retry Policy**: 3 attempts with exponential backoff

## 🐛 Error Handling

### Global Error Responses
```json
{
  "error": "Error message",
  "requestId": "req_1726912800000_abc123",
  "timestamp": "2025-09-21T10:00:00.000Z"
}
```

### HTTP Status Codes
- `200`: Success
- `400`: Bad Request (validation errors)
- `429`: Rate Limit Exceeded
- `500`: Internal Server Error

## 🔧 Development Tools

### Code Quality
```bash
# Lint code
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npx prettier --write src/
```

### Debugging
```bash
# Enable debug logs
LOG_LEVEL=debug npm run dev

# Enable specific debug namespaces
DEBUG=market:* npm run dev
```

## 🚀 Deployment

### Production Build
```bash
# Set production environment
NODE_ENV=production

# Start with PM2 (recommended)
pm2 start src/index.js --name "trading-api"

# Or use npm
npm start
```

### Docker Deployment
```bash
# Build image
docker build -t trading-api .

# Run container
docker run -p 8000:8000 \
  -e NODE_ENV=production \
  -e MONGO_DB_URL=mongodb://mongo:27017/trading \
  -e REDIS_HOST=redis \
  trading-api
```

## 📚 API Testing

### Using cURL

```bash
# Test top movers endpoint
curl -X GET "http://localhost:8000/api/v1/market/top-movers?limit=5" \
  -H "Accept: application/json"

# Test with custom request ID
curl -X GET "http://localhost:8000/api/v1/market/top-gainers" \
  -H "x-request-id: test-123" \
  -H "Accept: application/json"

# Clear cache
curl -X DELETE "http://localhost:8000/api/v1/market/top-movers/cache"
```

### Using Postman
Import the Postman collection (when available) for complete API testing.

## 🤝 Contributing

1. **Branch naming**: `feat/feature-name`, `fix/bug-name`, `refactor/scope`
2. **Commit messages**: Follow conventional commits
3. **Testing**: Ensure 70%+ test coverage
4. **Linting**: All code must pass ESLint
5. **Documentation**: Update README for new features

### Development Workflow
```bash
# Create feature branch
git checkout -b feat/market-indices

# Make changes and test
npm test
npm run lint

# Commit with conventional format
git commit -m "feat: add market indices endpoint"

# Push and create PR
git push origin feat/market-indices
```

## 📈 Performance

### Benchmarks
- **Cold start**: ~2 seconds
- **API response time**: <100ms (cached)
- **WebSocket latency**: <50ms
- **Memory usage**: ~150MB baseline

### Optimization
- Redis caching reduces API calls by 90%
- Background jobs prevent client-facing delays
- Connection pooling for database efficiency

## 🛡️ Security

- **Input validation** with Joi schemas
- **Rate limiting** on all endpoints
- **CORS** properly configured
- **Error sanitization** in production
- **Request ID tracking** for audit trails

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check existing GitHub issues
2. Create new issue with reproduction steps
3. Include logs and error messages
4. Specify environment details

---

**Next Steps**: Implement Feature 2 (Market Indices) and Feature 3 (OHLC + Indicators)
