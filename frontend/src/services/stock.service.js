import { baseApi } from "../api/base.api";

const StockService = {
    getTopIndices: () => baseApi.get("/stock/top-indices").then(response => response.data),
    getTopGainersLosers: () => baseApi.get("/stock/top-losers-gainers").then(response => response.data),
    searchStock: (params) => baseApi.get("/stock/search", {params}).then(response => response.data),
    getStock: (symbol, exchange) => {
        const url = exchange ? `stock/get/${symbol}?exchange=${exchange}` : `stock/get/${symbol}`;
        return baseApi.get(url).then(response => response.data);
    },
    getStockDetails: (symbol, exchange) => {
        const params = { symbol };
        if (exchange) params.exchange = exchange;
        return baseApi.get("/stock/details", { params }).then(response => response.data);
    }
}

export default StockService;