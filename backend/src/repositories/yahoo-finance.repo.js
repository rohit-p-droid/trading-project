import axios from "axios";
import yahooFinance from "yahoo-finance2";

export default yahooFinance;

export const getStockDataBySymbol = async (symbol) => {
    const result = await yahooFinance.quote(symbol);
    return result;
}

export const getTopGainers = async (count = 5) => {
    const url = "https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?count=25&scrIds=day_gainers";
    const { data } = await axios.get(url);
    const quotes = data.finance.result[0].quotes;

    return quotes.slice(0, count).map(q => ({
        name: q.shortName,
        symbol: q.symbol,
        price: q.regularMarketPrice,
        change: (q.regularMarketChange >= 0 ? "+" : "") + q.regularMarketChange.toFixed(2),
        percent: (q.regularMarketChangePercent >= 0 ? "+" : "") + q.regularMarketChangePercent.toFixed(2) + "%",
    }));
}

export const getTopLosers = async (count = 5) => {
    const url = "https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?count=25&scrIds=day_losers";
    const { data } = await axios.get(url);
    const quotes = data.finance.result[0].quotes;

    return quotes.slice(0, count).map(q => ({
        name: q.shortName,
        symbol: q.symbol,
        price: q.regularMarketPrice,
        change: (q.regularMarketChange >= 0 ? "+" : "") + q.regularMarketChange.toFixed(2),
        percent: (q.regularMarketChangePercent >= 0 ? "+" : "") + q.regularMarketChangePercent.toFixed(2) + "%",
    }));
}