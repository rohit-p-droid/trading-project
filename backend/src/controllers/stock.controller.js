import StockService from "../services/stocks.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/response.utils.js";

export const getTopIndices = asyncHandler(async (req, res) => {
    const data = await StockService.getTopIndices();
    return res.status(200).json(
        new ApiResponse(
            200,
            "Request successful",
            data
        )
    );
});

export const getTopLosersGainers = asyncHandler(async (req, res) => {
    const data = await StockService.getTopGainersLosers();
    return res.status(200).json(
        new ApiResponse(
            200,
            "Request Successfull",
            data
        )
    );
});

export const searchStocks = asyncHandler(async (req, res) => {
    const { q } = req.query;
    const data = await StockService.searchStocks(q)
    return res.status(200).json(
        new ApiResponse(
            200,
            "Request Successfull",
            data
        )
    );
});

export const getStockBySymbol = asyncHandler(async (req, res) => {
    const { symbol } = req.params;
    const {exchange}  = req.query;
    const data = await StockService.getStock(symbol, exchange);
    return res.status(200).json(
        new ApiResponse(
            200,
            "Request Successfull",
            data
        )
    );
})

export const getStockDetails = asyncHandler(async (req, res) => {
    const { symbol, exchange } = req.query;
    
    if (!symbol) {
        return res.status(400).json(
            new ApiResponse(
                400,
                "Symbol is required",
                null
            )
        );
    }

    const params = { 
        symbol, 
        exchange: exchange || 'NSE' 
    };
    
    const data = await StockService.getStockDetails(params);
    return res.status(200).json(
        new ApiResponse(
            200,
            "Request Successful",
            data
        )
    );
});



