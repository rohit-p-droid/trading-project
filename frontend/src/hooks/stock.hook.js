import { useQuery } from "@tanstack/react-query"
import StockService from "../services/stock.service";

export const useGetTopIndices = () => {
    return useQuery({
        queryKey: ['topIndices'],
        queryFn: StockService.getTopIndices,
        select: (data) => {
            return data.data;
        }
    });
}

export const useGetTopGainersLosers = (options = {}) => {
    const { 
        type = 'both', 
        limit = 5, 
        provider = 'reconciled',
        exchange = 'NSE',
        enabled = true 
    } = options;

    return useQuery({
        queryKey: ['topGainersLosers', type, limit, provider, exchange],
        queryFn: () => StockService.getTopGainersLosers({ 
            type, 
            limit, 
            provider, 
            exchange 
        }),
        select: (response) => {
            // The service now returns the correct structure with data in 'data' field
            if (response.statusCode === 200 && response.data) {
                return response.data;
            }
            // Fallback for old format
            if (response.message) {
                return response.message;
            }
            return response;
        },
        enabled,
        staleTime: 2 * 60 * 1000, // 2 minutes
        cacheTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: true,
        refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    });
}

export const useSearchStock = (keyword) => {
    return useQuery({
        queryKey: ['searchStock', keyword],
        queryFn: () => StockService.searchStock({ q: keyword }),
        select: (data) => data.data,
        enabled: !!keyword && keyword.length > 1, 
    });
}

export const useGetStock = (symbol, exchange) => {
    return useQuery({
        queryKey: ['getStock', symbol, exchange],
        queryFn: () => StockService.getStock(symbol, exchange),
        select: (data) => data.data,
        enabled: !! symbol && symbol.length > 1
    })
}

export const useGetStockDetails = (symbol, exchange) => {
    return useQuery({
        queryKey: ['getStockDetails', symbol, exchange],
        queryFn: () => StockService.getStockDetails(symbol, exchange),
        select: (data) => data.data,
        enabled: !! symbol && symbol.length > 1,
        staleTime: 5 * 60 * 1000, // 5 minutes
        cacheTime: 10 * 60 * 1000, // 10 minutes
    })
}