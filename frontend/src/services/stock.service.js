import { baseApi } from "../api/base.api";

const StockService = {
    getTopIndices: () => baseApi.get("/stock/top-indices").then(response => response.data),
    
    getTopGainersLosers: (params = {}) => {
        // Use the new market API endpoint with enhanced parameters
        const { type, limit, provider, exchange } = params;
        const queryParams = new URLSearchParams();
        
        if (type && type !== 'both') queryParams.append('type', type);
        if (limit) queryParams.append('limit', limit);
        if (provider) queryParams.append('provider', provider);
        if (exchange) queryParams.append('exchange', exchange);
        
        const url = `/market/top-movers${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        return baseApi.get(url).then(response => {
            const apiResponse = response.data;
            // Extract the actual data from the message field and restructure
            if (apiResponse.statusCode === 200 && apiResponse.message) {
                return {
                    statusCode: apiResponse.statusCode,
                    success: apiResponse.success,
                    data: apiResponse.message, // Put the actual market data in 'data' field
                    message: apiResponse.data // Put the success message in 'message' field
                };
            }
            return apiResponse;
        });
    },
    
    // Legacy method for backward compatibility
    getTopGainersLosersLegacy: () => baseApi.get("/stock/top-losers-gainers").then(response => response.data),
    
    searchStock: (params) => baseApi.get("/stock/search", {params}).then(response => response.data),
    
    getStock: (symbol, exchange) => {
        const url = exchange ? `stock/get/${symbol}?exchange=${exchange}` : `stock/get/${symbol}`;
        return baseApi.get(url).then(response => response.data);
    },
    
    getStockDetails: (symbol, exchange) => {
        const params = { symbol };
        if (exchange) params.exchange = exchange;
        return baseApi.get("/stock/details", { params }).then(response => response.data);
    },

    // New methods for enhanced market data
    getTopGainers: (params = {}) => {
        const queryParams = new URLSearchParams();
        const { limit, provider, exchange } = params;
        
        if (limit) queryParams.append('limit', limit);
        if (provider) queryParams.append('provider', provider);
        if (exchange) queryParams.append('exchange', exchange);
        
        const url = `/market/top-gainers${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        return baseApi.get(url).then(response => response.data);
    },

    getTopLosers: (params = {}) => {
        const queryParams = new URLSearchParams();
        const { limit, provider, exchange } = params;
        
        if (limit) queryParams.append('limit', limit);
        if (provider) queryParams.append('provider', provider);
        if (exchange) queryParams.append('exchange', exchange);
        
        const url = `/market/top-losers${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
        return baseApi.get(url).then(response => response.data);
    },

    // Cache management
    clearTopMoversCache: () => {
        return baseApi.delete("/market/top-movers/cache").then(response => response.data);
    }
}

export default StockService;