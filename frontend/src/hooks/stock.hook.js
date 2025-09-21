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

export const useGetTopGainersLosers = () => {
    return useQuery({
        queryKey: ['topGainersLosers'],
        queryFn: StockService.getTopGainersLosers,
        select: (data) => {
            return data.data;
        }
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