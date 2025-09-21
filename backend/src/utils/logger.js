/**
 * Logger utility using Pino for structured logging
 * Purpose: Centralized logging with request IDs and JSON format
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import pino from 'pino';
import { config } from '../config/index.js';

const logger = pino({
  level: config.LOG_LEVEL || 'info',
  transport: config.NODE_ENV === 'development' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  } : undefined,
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
});

/**
 * Create a child logger with request context
 * @param {string} requestId - Unique request identifier
 * @param {Object} context - Additional context to include
 * @returns {Object} Child logger instance
 */
export const createRequestLogger = (requestId, context = {}) => {
  return logger.child({ requestId, ...context });
};

export default logger;
