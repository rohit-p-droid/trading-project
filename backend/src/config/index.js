import dotenv from "dotenv";

dotenv.config({
    path: "./.env",
});

export const config = {
    // Server
    PORT: process.env.PORT || 3000,
    NODE_ENV: process.env.NODE_ENV || 'development',
    
    // CORS
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
    
    // Database
    MONGO_DB_URL: process.env.MONGO_DB_URL,
    
    // Redis
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: parseInt(process.env.REDIS_PORT) || 6379,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD,
    
    // Logging
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',
    
    // External APIs
    TWELVE_DATA_API: process.env.TWELVE_DATA_API,
    TWELVE_DATA_API_KEY: process.env.TWELVE_DATA_API_KEY,
    ALPHA_VANTAGE_API_KEY: process.env.ALPHA_VANTAGE_API_KEY,
    FINANCIALMODELINGPREP_API_KEY: process.env.FINANCIALMODELINGPREP_API_KEY,
    
    // Top Movers Configuration
    TOP_MOVERS_PROVIDERS: process.env.TOP_MOVERS_PROVIDERS?.split(',') || ['yahoo', 'fmp'],
    FMP_API_KEY: process.env.FMP_API_KEY || process.env.FINANCIALMODELINGPREP_API_KEY,
    TOP_MOVERS_ALERT_THRESHOLD: parseInt(process.env.TOP_MOVERS_ALERT_THRESHOLD) || 5,
    ALERT_WEBHOOK_URL: process.env.ALERT_WEBHOOK_URL,
    
    // Rate Limiting
    RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000, // 1 minute
    RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    
    // Job Queue
    JOB_CONCURRENCY: parseInt(process.env.JOB_CONCURRENCY) || 1,
    
    // Cache TTL (seconds)
    CACHE_TTL_INDICES: parseInt(process.env.CACHE_TTL_INDICES) || 30,
    CACHE_TTL_TOP_MOVERS: parseInt(process.env.CACHE_TTL_TOP_MOVERS) || 60,
    CACHE_TTL_OHLC: parseInt(process.env.CACHE_TTL_OHLC) || 60,
};