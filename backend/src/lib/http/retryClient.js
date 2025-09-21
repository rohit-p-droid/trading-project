/**
 * HTTP client with retry logic, exponential backoff, and circuit breaker
 * Purpose: Reliable external API calls with proper error handling
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import axios from 'axios';
import logger from '../../utils/logger.js';

class RetryClient {
  constructor(options = {}) {
    this.maxRetries = options.maxRetries || 3;
    this.initialDelay = options.initialDelay || 1000;
    this.maxDelay = options.maxDelay || 10000;
    this.timeout = options.timeout || 30000;
    
    // Circuit breaker state
    this.failures = 0;
    this.maxFailures = options.maxFailures || 5;
    this.resetTimeout = options.resetTimeout || 60000; // 1 minute
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.nextAttempt = Date.now();

    this.client = axios.create({
      timeout: this.timeout,
      headers: {
        'User-Agent': 'Trading-Analytics-Bot/1.0',
      },
    });
  }

  /**
   * Check if circuit breaker allows the request
   * @returns {boolean} Whether request is allowed
   */
  isRequestAllowed() {
    if (this.state === 'CLOSED') {
      return true;
    }
    
    if (this.state === 'OPEN') {
      if (Date.now() >= this.nextAttempt) {
        this.state = 'HALF_OPEN';
        return true;
      }
      return false;
    }
    
    // HALF_OPEN state
    return true;
  }

  /**
   * Handle successful request
   */
  onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  /**
   * Handle failed request
   */
  onFailure() {
    this.failures += 1;
    
    if (this.failures >= this.maxFailures) {
      this.state = 'OPEN';
      this.nextAttempt = Date.now() + this.resetTimeout;
      logger.warn({
        failures: this.failures,
        nextAttempt: new Date(this.nextAttempt),
      }, 'Circuit breaker opened');
    }
  }

  /**
   * Calculate delay for retry with exponential backoff
   * @param {number} attempt - Current attempt number (0-based)
   * @returns {number} Delay in milliseconds
   */
  calculateDelay(attempt) {
    const delay = this.initialDelay * Math.pow(2, attempt);
    return Math.min(delay, this.maxDelay);
  }

  /**
   * Check if error is retryable
   * @param {Error} error - Error to check
   * @returns {boolean} Whether error is retryable
   */
  isRetryableError(error) {
    if (!error.response) {
      // Network errors are retryable
      return true;
    }

    const status = error.response.status;
    // Retry on 5xx server errors and 429 rate limit
    return status >= 500 || status === 429;
  }

  /**
   * Make HTTP request with retry logic
   * @param {Object} config - Axios request config
   * @returns {Promise<any>} Response data
   */
  async request(config) {
    if (!this.isRequestAllowed()) {
      throw new Error('Circuit breaker is OPEN - request blocked');
    }

    let lastError;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        const response = await this.client.request(config);
        this.onSuccess();
        
        logger.debug({
          url: config.url,
          method: config.method,
          status: response.status,
          attempt: attempt + 1,
        }, 'HTTP request successful');

        return response.data;
      } catch (error) {
        lastError = error;

        logger.warn({
          url: config.url,
          method: config.method,
          attempt: attempt + 1,
          error: error.message,
          status: error.response?.status,
        }, 'HTTP request failed');

        // Don't retry on last attempt or non-retryable errors
        if (attempt === this.maxRetries || !this.isRetryableError(error)) {
          break;
        }

        // Wait before retry
        const delay = this.calculateDelay(attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    this.onFailure();
    throw lastError;
  }

  /**
   * GET request
   * @param {string} url - Request URL
   * @param {Object} config - Additional config
   * @returns {Promise<any>} Response data
   */
  async get(url, config = {}) {
    return this.request({ ...config, method: 'GET', url });
  }

  /**
   * POST request
   * @param {string} url - Request URL
   * @param {any} data - Request data
   * @param {Object} config - Additional config
   * @returns {Promise<any>} Response data
   */
  async post(url, data, config = {}) {
    return this.request({ ...config, method: 'POST', url, data });
  }
}

// Create default instance
const retryClient = new RetryClient();

export default retryClient;
export { RetryClient };
