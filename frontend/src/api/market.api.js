/**
 * Market API service for frontend
 * Purpose: API calls for market data endpoints
 * Author: AI-Generated  
 * Created: 2025-09-21
 */

import { baseApi } from './base.api.js';

export const marketApi = {
  /**
   * Get top movers (gainers and losers)
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of stocks per category
   * @param {string} params.type - Type of data ('gainers', 'losers', 'both')
   * @returns {Promise<Object>} API response
   */
  getTopMovers: async (params = {}) => {
    const response = await baseApi.get('/market/top-movers', { params });
    const apiResponse = response.data;
    
    // Extract the actual data from the message field and add metadata
    if (apiResponse.statusCode === 200 && apiResponse.message) {
      return {
        statusCode: apiResponse.statusCode,
        success: apiResponse.success,
        data: apiResponse.message, // Put the actual market data in 'data' field
        message: apiResponse.data // Put the success message in 'message' field
      };
    }
    
    return apiResponse;
  },

  /**
   * Get top gainers only
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of stocks to return
   * @returns {Promise<Object>} API response
   */
  getTopGainers: async (params = {}) => {
    const response = await baseApi.get('/market/top-gainers', { params });
    return response.data;
  },

  /**
   * Get top losers only
   * @param {Object} params - Query parameters
   * @param {number} params.limit - Number of stocks to return
   * @returns {Promise<Object>} API response
   */
  getTopLosers: async (params = {}) => {
    const response = await baseApi.get('/market/top-losers', { params });
    return response.data;
  },

  /**
   * Clear top movers cache
   * @returns {Promise<Object>} API response
   */
  clearTopMoversCache: async () => {
    const response = await baseApi.delete('/market/top-movers/cache');
    return response.data;
  },
};
