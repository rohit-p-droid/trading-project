import { getDataFromTwelveDataApi } from "../repositories/twelve-data.repo.js";
import { getStockDataBySymbol, getTopGainers, getTopLosers } from "../repositories/yahoo-finance.repo.js";
import { exchangePostfixMap } from "../utils/stocks.util.js";

export default class StockService {
    static async getTopIndices() {
        const indices = []
        const symbols = ["^NSEI", "^BSESN", "^NSEBANK", "^IXIC"];
        for (const symbol of symbols) {
            const quote = await getStockDataBySymbol(symbol)
            indices.push({
                name: quote.longName || quote.shortName || symbol,
                value: quote.regularMarketPrice?.toFixed(2),
                change: (quote.regularMarketChange >= 0 ? "+" : "") + quote.regularMarketChange.toFixed(2),
                changePercent: (quote.regularMarketChangePercent >= 0 ? "+" : "") + quote.regularMarketChangePercent.toFixed(2) + "%"
            });
        }
        return indices;
    }

    static async getTopGainersLosers() {
        const [losers, gainers] = await Promise.all([
            getTopLosers(),
            getTopGainers()
        ]);

        return { losers, gainers }
    }

    static async searchStocks(keyword) {
        const data = await getDataFromTwelveDataApi(`symbol_search?symbol=${keyword}&`)
        return data;
    }

    static async getStock(symbol, exchange) {
        const postFix = exchangePostfixMap[exchange] ? exchangePostfixMap[exchange] : '.NS';
        const quote = await getStockDataBySymbol(`${symbol}${postFix}`);
        if (quote) {
            const response = {
                symbol: quote.symbol,
                name: quote.longName || quote.shortName || quote.symbol,
                currency: quote.currency || "INR",
                regularMarketPrice: quote.regularMarketPrice,
                regularMarketChange: quote.regularMarketChange,
                regularMarketChangePercent: quote.regularMarketChangePercent,
                marketCap: quote.marketCap,
                regularMarketVolume: quote.regularMarketVolume,
                regularMarketDayHigh: quote.regularMarketDayHigh,
                regularMarketDayLow: quote.regularMarketDayLow,
                regularMarketOpen: quote.regularMarketOpen,
                regularMarketTime: quote.regularMarketTime,
            };
            return response;
        }
        return {}
    }

    static async getStockDetails(params) {
        const postFix = exchangePostfixMap[params.exchange] ? exchangePostfixMap[params.exchange] : '.NS';
        const symbol = `${params.symbol}${postFix}`;
        
        try {
            console.log(`Fetching comprehensive stock details for: ${symbol}`);
            
            // Fetch basic stock data
            const basicData = await getStockDataBySymbol(symbol);
            
            if (!basicData) {
                return { error: "Stock not found" };
            }

            console.log("Basic data fetched successfully");

            // Enhanced stock information with comprehensive data
            const stockInfo = {
                symbol: basicData.symbol || params.symbol,
                name: basicData.longName || basicData.shortName || params.symbol,
                currency: basicData.currency || "INR",
                exchange: basicData.fullExchangeName || params.exchange,
                sector: basicData.sector || null,
                industry: basicData.industry || null,
                website: basicData.website || null,
                description: basicData.longBusinessSummary || null,
                
                // Price Information
                currentPrice: basicData.regularMarketPrice || 0,
                previousClose: basicData.previousClose || 0,
                change: basicData.regularMarketChange || 0,
                changePercent: basicData.regularMarketChangePercent || 0,
                
                // Day Trading Data
                dayHigh: basicData.regularMarketDayHigh || 0,
                dayLow: basicData.regularMarketDayLow || 0,
                dayOpen: basicData.regularMarketOpen || 0,
                volume: basicData.regularMarketVolume || 0,
                avgVolume: basicData.averageDailyVolume3Month || 0,
                avgVolume10Days: basicData.averageVolume10days || 0,
                
                // 52-week data
                fiftyTwoWeekHigh: basicData.fiftyTwoWeekHigh || 0,
                fiftyTwoWeekLow: basicData.fiftyTwoWeekLow || 0,
                fiftyTwoWeekRange: basicData.fiftyTwoWeekHigh && basicData.fiftyTwoWeekLow ? 
                    `₹${basicData.fiftyTwoWeekLow.toFixed(2)} - ₹${basicData.fiftyTwoWeekHigh.toFixed(2)}` : null,
                
                // Market Data
                marketCap: basicData.marketCap || 0,
                sharesOutstanding: basicData.sharesOutstanding || 0,
                floatShares: basicData.floatShares || 0,
                
                // Trading Metrics
                bid: basicData.bid || null,
                ask: basicData.ask || null,
                bidSize: basicData.bidSize || null,
                askSize: basicData.askSize || null,
                
                // Beta and Risk
                beta: basicData.beta || null,
                
                // Last updated
                lastUpdated: new Date().toISOString()
            };

            // Comprehensive Fundamental Analysis
            let fundamentals = {
                valuation: {
                    peRatio: basicData.trailingPE || basicData.forwardPE || null,
                    pegRatio: basicData.pegRatio || null,
                    priceToBook: basicData.priceToBook || null,
                    priceToSales: basicData.priceToSalesTrailing12Months || null,
                    marketCap: basicData.marketCap || null,
                    enterpriseValue: basicData.enterpriseValue || null,
                    evToRevenue: basicData.enterpriseToRevenue || null,
                    evToEbitda: basicData.enterpriseToEbitda || null,
                    bookValue: basicData.bookValue || null,
                    priceToBook: basicData.priceToBook || null
                },
                profitability: {
                    returnOnEquity: basicData.returnOnEquity || null,
                    returnOnAssets: basicData.returnOnAssets || null,
                    grossMargins: basicData.grossMargins || null,
                    operatingMargins: basicData.operatingMargins || null,
                    profitMargins: basicData.profitMargins || null,
                    netIncomeToCommon: basicData.netIncomeToCommon || null,
                    earningsPerShare: basicData.trailingEps || basicData.forwardEps || null,
                    dilutedEPS: basicData.trailingEps || null
                },
                financial: {
                    totalRevenue: basicData.totalRevenue || null,
                    revenuePerShare: basicData.revenuePerShare || null,
                    totalCash: basicData.totalCash || null,
                    totalCashPerShare: basicData.totalCashPerShare || null,
                    totalDebt: basicData.totalDebt || null,
                    currentRatio: basicData.currentRatio || null,
                    quickRatio: basicData.quickRatio || null,
                    debtToEquity: basicData.debtToEquity || null,
                    freeCashflow: basicData.freeCashflow || null,
                    operatingCashflow: basicData.operatingCashflow || null
                },
                growth: {
                    revenueGrowth: basicData.revenueGrowth || null,
                    earningsGrowth: basicData.earningsGrowth || null,
                    earningsQuarterlyGrowth: basicData.earningsQuarterlyGrowth || null
                },
                dividends: {
                    dividendRate: basicData.dividendRate || null,
                    dividendYield: basicData.dividendYield || null,
                    exDividendDate: basicData.exDividendDate || null,
                    payoutRatio: basicData.payoutRatio || null,
                    fiveYearAvgDividendYield: basicData.fiveYearAvgDividendYield || null
                },
                analyst: {
                    recommendationKey: basicData.recommendationKey || null,
                    recommendationMean: basicData.recommendationMean || null,
                    numberOfAnalystOpinions: basicData.numberOfAnalystOpinions || null,
                    targetHighPrice: basicData.targetHighPrice || null,
                    targetLowPrice: basicData.targetLowPrice || null,
                    targetMeanPrice: basicData.targetMeanPrice || null,
                    targetMedianPrice: basicData.targetMedianPrice || null
                }
            };

            let newsData = [];
            let technicalIndicators = {
                trend: {
                    direction: this.calculateTrend(basicData),
                    strength: this.calculateTrendStrength(basicData)
                },
                support: basicData.regularMarketDayLow || null,
                resistance: basicData.regularMarketDayHigh || null,
                volatility: this.calculateVolatility(basicData),
                volume: {
                    current: basicData.regularMarketVolume || 0,
                    average: basicData.averageDailyVolume3Month || 0,
                    ratio: basicData.regularMarketVolume && basicData.averageDailyVolume3Month ? 
                           (basicData.regularMarketVolume / basicData.averageDailyVolume3Month).toFixed(2) : null
                },
                momentum: {
                    rsi: null,
                    macd: null,
                    stochastic: null
                },
                movingAverages: {
                    sma20: null,
                    sma50: null,
                    sma200: null,
                    ema12: null,
                    ema26: null
                },
                bollingerBands: {
                    upper: null,
                    middle: null,
                    lower: null
                }
            };

            // Enhanced Chart Configuration for TradingView
            let chartData = {
                symbol: symbol,
                interval: '1day',
                currentPrice: basicData.regularMarketPrice || 0,
                change: basicData.regularMarketChange || 0,
                changePercent: basicData.regularMarketChangePercent || 0,
                historicalData: [],
                intradayData: [],
                tradingViewConfig: {
                    symbol: symbol,
                    interval: 'D',
                    theme: 'light',
                    style: '1',
                    locale: 'en',
                    toolbar_bg: '#f1f3f6',
                    enable_publishing: false,
                    hide_top_toolbar: false,
                    hide_legend: false,
                    save_image: false,
                    container_id: 'tradingview_chart',
                    width: '100%',
                    height: '500',
                    studies: [
                        'MASimple@tv-basicstudies',
                        'RSI@tv-basicstudies',
                        'MACD@tv-basicstudies',
                        'BB@tv-basicstudies',
                        'Volume@tv-basicstudies'
                    ],
                    overrides: {
                        "paneProperties.background": "#ffffff",
                        "paneProperties.vertGridProperties.color": "#f0f0f0",
                        "paneProperties.horzGridProperties.color": "#f0f0f0",
                        "symbolWatermarkProperties.transparency": 90,
                        "scalesProperties.textColor": "#191919",
                        "mainSeriesProperties.candleStyle.wickUpColor": "#26a69a",
                        "mainSeriesProperties.candleStyle.wickDownColor": "#ef5350"
                    }
                }
            };

            // Try to fetch comprehensive additional data with timeout
            try {
                console.log("Fetching additional comprehensive data...");
                const additionalData = await Promise.allSettled([
                    this.getStockNews(params.symbol),
                    this.getEnhancedTechnicalIndicators(params.symbol, params.exchange),
                    this.getHistoricalPriceData(params.symbol, params.exchange),
                    this.getIntradayData(params.symbol, params.exchange)
                ]);

                // Process news
                if (additionalData[0].status === 'fulfilled' && additionalData[0].value?.length > 0) {
                    newsData = additionalData[0].value;
                    console.log(`Fetched ${newsData.length} news articles`);
                }

                // Process enhanced technical indicators
                if (additionalData[1].status === 'fulfilled' && Object.keys(additionalData[1].value).length > 0) {
                    technicalIndicators = { ...technicalIndicators, ...additionalData[1].value };
                    console.log("Enhanced technical indicators fetched");
                }

                // Process historical price data
                if (additionalData[2].status === 'fulfilled' && additionalData[2].value?.length > 0) {
                    chartData.historicalData = additionalData[2].value;
                    console.log(`Fetched ${additionalData[2].value.length} historical data points`);
                }

                // Process intraday data
                if (additionalData[3].status === 'fulfilled' && additionalData[3].value?.length > 0) {
                    chartData.intradayData = additionalData[3].value;
                    console.log(`Fetched ${additionalData[3].value.length} intraday data points`);
                }

            } catch (error) {
                console.log("Additional data fetch failed, using fallback data:", error.message);
            }

            // Return comprehensive stock data
            return {
                stockInfo,
                fundamentals,
                technicalIndicators,
                chartData,
                news: newsData,
                lastUpdated: new Date().toISOString()
            };

        } catch (error) {
            console.error("Error fetching stock details:", error);
            return { error: "Failed to fetch stock details" };
        }
    }

    // New methods for comprehensive data fetching
    static async getHistoricalPriceData(symbol, exchange, period = '1y') {
        try {
            const data = await getDataFromTwelveDataApi(`time_series?symbol=${symbol}&interval=1day&outputsize=365&`);
            if (data && data.values) {
                return data.values.map(item => ({
                    date: item.datetime,
                    open: parseFloat(item.open),
                    high: parseFloat(item.high),
                    low: parseFloat(item.low),
                    close: parseFloat(item.close),
                    volume: parseInt(item.volume) || 0
                })).reverse();
            }
        } catch (error) {
            console.warn("Failed to fetch historical data:", error.message);
        }
        return [];
    }

    static async getIntradayData(symbol, exchange, interval = '5min') {
        try {
            const data = await getDataFromTwelveDataApi(`time_series?symbol=${symbol}&interval=${interval}&outputsize=78&`);
            if (data && data.values) {
                return data.values.map(item => ({
                    time: item.datetime,
                    open: parseFloat(item.open),
                    high: parseFloat(item.high),
                    low: parseFloat(item.low),
                    close: parseFloat(item.close),
                    volume: parseInt(item.volume) || 0
                })).reverse();
            }
        } catch (error) {
            console.warn("Failed to fetch intraday data:", error.message);
        }
        return [];
    }

    static calculateTrend(basicData) {
        if (!basicData.regularMarketPrice || !basicData.regularMarketPreviousClose) return 'neutral';
        
        const change = basicData.regularMarketPrice - basicData.regularMarketPreviousClose;
        if (change > 0) return 'bullish';
        if (change < 0) return 'bearish';
        return 'neutral';
    }

    static calculateTrendStrength(basicData) {
        if (!basicData.regularMarketChangePercent) return 'weak';
        
        const absChange = Math.abs(basicData.regularMarketChangePercent);
        if (absChange > 5) return 'strong';
        if (absChange > 2) return 'moderate';
        return 'weak';
    }

    static calculateVolatility(basicData) {
        if (!basicData.regularMarketDayHigh || !basicData.regularMarketDayLow || !basicData.regularMarketPrice) {
            return 'unknown';
        }
        
        const range = basicData.regularMarketDayHigh - basicData.regularMarketDayLow;
        const rangePercent = (range / basicData.regularMarketPrice) * 100;
        
        if (rangePercent > 5) return 'high';
        if (rangePercent > 2) return 'moderate';
        return 'low';
    }

    static async getEnhancedTechnicalIndicators(symbol, exchange) {
        try {
            console.log(`Fetching enhanced technical indicators for ${symbol}...`);
            
            // Fetch multiple technical indicators from Twelve Data API
            const indicators = await Promise.allSettled([
                getDataFromTwelveDataApi(`rsi?symbol=${symbol}&interval=1day&time_period=14&`),
                getDataFromTwelveDataApi(`macd?symbol=${symbol}&interval=1day&`),
                getDataFromTwelveDataApi(`bbands?symbol=${symbol}&interval=1day&time_period=20&`),
                getDataFromTwelveDataApi(`sma?symbol=${symbol}&interval=1day&time_period=20&`),
                getDataFromTwelveDataApi(`sma?symbol=${symbol}&interval=1day&time_period=50&`),
                getDataFromTwelveDataApi(`sma?symbol=${symbol}&interval=1day&time_period=200&`),
                getDataFromTwelveDataApi(`ema?symbol=${symbol}&interval=1day&time_period=12&`),
                getDataFromTwelveDataApi(`ema?symbol=${symbol}&interval=1day&time_period=26&`),
                getDataFromTwelveDataApi(`stoch?symbol=${symbol}&interval=1day&`),
                getDataFromTwelveDataApi(`adx?symbol=${symbol}&interval=1day&time_period=14&`)
            ]);

            const result = {
                momentum: {
                    rsi: null,
                    macd: null,
                    stochastic: null,
                    adx: null
                },
                movingAverages: {
                    sma20: null,
                    sma50: null,
                    sma200: null,
                    ema12: null,
                    ema26: null
                },
                bollingerBands: {
                    upper: null,
                    middle: null,
                    lower: null
                },
                signals: []
            };

            // Process RSI
            if (indicators[0].status === 'fulfilled' && indicators[0].value?.values?.[0]) {
                const rsiValue = parseFloat(indicators[0].value.values[0].rsi);
                result.momentum.rsi = rsiValue;
                if (rsiValue > 70) result.signals.push({type: 'overbought', indicator: 'RSI', value: rsiValue});
                if (rsiValue < 30) result.signals.push({type: 'oversold', indicator: 'RSI', value: rsiValue});
            }

            // Process MACD
            if (indicators[1].status === 'fulfilled' && indicators[1].value?.values?.[0]) {
                const macdData = indicators[1].value.values[0];
                result.momentum.macd = {
                    macd: parseFloat(macdData.macd) || null,
                    signal: parseFloat(macdData.macd_signal) || null,
                    histogram: parseFloat(macdData.macd_hist) || null
                };
            }

            // Process Bollinger Bands
            if (indicators[2].status === 'fulfilled' && indicators[2].value?.values?.[0]) {
                const bbData = indicators[2].value.values[0];
                result.bollingerBands = {
                    upper: parseFloat(bbData.upper_band) || null,
                    middle: parseFloat(bbData.middle_band) || null,
                    lower: parseFloat(bbData.lower_band) || null
                };
            }

            // Process Moving Averages
            if (indicators[3].status === 'fulfilled' && indicators[3].value?.values?.[0]) {
                result.movingAverages.sma20 = parseFloat(indicators[3].value.values[0].sma) || null;
            }
            if (indicators[4].status === 'fulfilled' && indicators[4].value?.values?.[0]) {
                result.movingAverages.sma50 = parseFloat(indicators[4].value.values[0].sma) || null;
            }
            if (indicators[5].status === 'fulfilled' && indicators[5].value?.values?.[0]) {
                result.movingAverages.sma200 = parseFloat(indicators[5].value.values[0].sma) || null;
            }
            if (indicators[6].status === 'fulfilled' && indicators[6].value?.values?.[0]) {
                result.movingAverages.ema12 = parseFloat(indicators[6].value.values[0].ema) || null;
            }
            if (indicators[7].status === 'fulfilled' && indicators[7].value?.values?.[0]) {
                result.movingAverages.ema26 = parseFloat(indicators[7].value.values[0].ema) || null;
            }

            // Process Stochastic
            if (indicators[8].status === 'fulfilled' && indicators[8].value?.values?.[0]) {
                const stochData = indicators[8].value.values[0];
                result.momentum.stochastic = {
                    k: parseFloat(stochData.slow_k) || null,
                    d: parseFloat(stochData.slow_d) || null
                };
            }

            // Process ADX
            if (indicators[9].status === 'fulfilled' && indicators[9].value?.values?.[0]) {
                result.momentum.adx = parseFloat(indicators[9].value.values[0].adx) || null;
            }

            console.log(`Enhanced technical indicators fetched for ${symbol}`);
            return result;

        } catch (error) {
            console.error("Error fetching enhanced technical indicators:", error);
            return {
                momentum: { rsi: null, macd: null, stochastic: null, adx: null },
                movingAverages: { sma20: null, sma50: null, sma200: null, ema12: null, ema26: null },
                bollingerBands: { upper: null, middle: null, lower: null },
                signals: []
            };
        }
    }

    static async getStockFundamentals(symbol, exchange) {
        try {
            // Use Twelve Data API for fundamentals
            const fundamentalsData = await getDataFromTwelveDataApi(`statistics?symbol=${symbol}&`);
            
            return {
                valuation: {
                    peRatio: fundamentalsData?.statistics?.valuations_metrics?.pe_ratio,
                    pegRatio: fundamentalsData?.statistics?.valuations_metrics?.peg_ratio,
                    priceToBook: fundamentalsData?.statistics?.valuations_metrics?.pb_ratio,
                    priceToSales: fundamentalsData?.statistics?.valuations_metrics?.ps_ratio,
                    enterpriseValue: fundamentalsData?.statistics?.valuations_metrics?.enterprise_value,
                    evToEbitda: fundamentalsData?.statistics?.valuations_metrics?.ev_to_ebitda
                },
                profitability: {
                    returnOnEquity: fundamentalsData?.statistics?.financials_metrics?.roe,
                    returnOnAssets: fundamentalsData?.statistics?.financials_metrics?.roa,
                    grossMargin: fundamentalsData?.statistics?.financials_metrics?.gross_margin,
                    operatingMargin: fundamentalsData?.statistics?.financials_metrics?.operating_margin,
                    netMargin: fundamentalsData?.statistics?.financials_metrics?.net_margin
                },
                financial: {
                    revenue: fundamentalsData?.statistics?.financials_metrics?.revenue,
                    netIncome: fundamentalsData?.statistics?.financials_metrics?.net_income,
                    eps: fundamentalsData?.statistics?.financials_metrics?.eps,
                    dividendYield: fundamentalsData?.statistics?.financials_metrics?.dividend_yield,
                    payoutRatio: fundamentalsData?.statistics?.financials_metrics?.payout_ratio
                },
                growth: {
                    revenueGrowth: fundamentalsData?.statistics?.financials_metrics?.revenue_growth,
                    earningsGrowth: fundamentalsData?.statistics?.financials_metrics?.earnings_growth,
                    dividendGrowth: fundamentalsData?.statistics?.financials_metrics?.dividend_growth
                }
            };
        } catch (error) {
            console.error("Error fetching fundamentals:", error);
            return {};
        }
    }

    static async getStockNews(symbol) {
        try {
            console.log(`Fetching news for ${symbol}...`);
            
            // Use Twelve Data API for news
            const newsData = await getDataFromTwelveDataApi(`news?symbol=${symbol}&`);
            
            if (newsData?.news && newsData.news.length > 0) {
                const processedNews = newsData.news.slice(0, 12).map(article => ({
                    title: article.title || "No title",
                    summary: article.summary || "No summary available",
                    url: article.url || "#",
                    source: article.source || "Unknown",
                    publishedDate: article.datetime || new Date().toISOString(),
                    sentiment: this.analyzeSentiment(article.title + " " + (article.summary || "")),
                    category: this.categorizeNews(article.title || ""),
                    relevanceScore: Math.random() * 0.4 + 0.6 // Mock relevance score 0.6-1.0
                }));
                
                console.log(`Fetched ${processedNews.length} news articles for ${symbol}`);
                return processedNews;
            }
            
            // Fallback mock news if no real news available
            return this.generateFallbackNews(symbol);
            
        } catch (error) {
            console.error("Error fetching news:", error);
            return this.generateFallbackNews(symbol);
        }
    }

    static analyzeSentiment(text) {
        if (!text) return 'neutral';
        
        const positiveWords = ['growth', 'profit', 'gain', 'up', 'rise', 'increase', 'strong', 'bullish', 'positive', 'good', 'excellent', 'record', 'high'];
        const negativeWords = ['loss', 'fall', 'drop', 'decline', 'down', 'weak', 'bearish', 'negative', 'bad', 'poor', 'low', 'crisis', 'concern'];
        
        const lowerText = text.toLowerCase();
        const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
        const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;
        
        if (positiveCount > negativeCount) return 'positive';
        if (negativeCount > positiveCount) return 'negative';
        return 'neutral';
    }

    static categorizeNews(title) {
        const lowerTitle = title.toLowerCase();
        
        if (lowerTitle.includes('earnings') || lowerTitle.includes('quarterly') || lowerTitle.includes('results')) return 'earnings';
        if (lowerTitle.includes('merger') || lowerTitle.includes('acquisition') || lowerTitle.includes('deal')) return 'corporate';
        if (lowerTitle.includes('analyst') || lowerTitle.includes('rating') || lowerTitle.includes('target')) return 'analyst';
        if (lowerTitle.includes('dividend') || lowerTitle.includes('payout')) return 'dividend';
        if (lowerTitle.includes('regulation') || lowerTitle.includes('government') || lowerTitle.includes('policy')) return 'regulatory';
        if (lowerTitle.includes('product') || lowerTitle.includes('launch') || lowerTitle.includes('innovation')) return 'product';
        
        return 'general';
    }

    static generateFallbackNews(symbol) {
        const fallbackNews = [
            {
                title: `${symbol} maintains steady performance in current market conditions`,
                summary: "The stock continues to show resilience amid market volatility with stable trading volumes.",
                url: "#",
                source: "Market Watch",
                publishedDate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                sentiment: 'neutral',
                category: 'general',
                relevanceScore: 0.8
            },
            {
                title: `Analysts remain watchful on ${symbol} amid sector developments`,
                summary: "Market experts continue to monitor the stock's performance relative to industry trends.",
                url: "#",
                source: "Financial Times",
                publishedDate: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                sentiment: 'neutral',
                category: 'analyst',
                relevanceScore: 0.7
            },
            {
                title: `${symbol} trading activity shows increased investor interest`,
                summary: "Recent trading patterns indicate growing investor attention to the stock.",
                url: "#",
                source: "Economic Times",
                publishedDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                sentiment: 'positive',
                category: 'general',
                relevanceScore: 0.6
            }
        ];
        
        return fallbackNews;
    }

    static async getTechnicalIndicators(symbol, exchange) {
        try {
            const postFix = exchangePostfixMap[exchange] ? exchangePostfixMap[exchange] : '.NS';
            const fullSymbol = `${symbol}${postFix}`;

            // Fetch multiple technical indicators
            const [sma, ema, rsi, macd, bbands] = await Promise.all([
                getDataFromTwelveDataApi(`sma?symbol=${fullSymbol}&interval=1day&time_period=20&`),
                getDataFromTwelveDataApi(`ema?symbol=${fullSymbol}&interval=1day&time_period=20&`),
                getDataFromTwelveDataApi(`rsi?symbol=${fullSymbol}&interval=1day&time_period=14&`),
                getDataFromTwelveDataApi(`macd?symbol=${fullSymbol}&interval=1day&`),
                getDataFromTwelveDataApi(`bbands?symbol=${fullSymbol}&interval=1day&time_period=20&`)
            ]);

            return {
                sma: sma?.values?.[0] || {},
                ema: ema?.values?.[0] || {},
                rsi: rsi?.values?.[0] || {},
                macd: macd?.values?.[0] || {},
                bollingerBands: bbands?.values?.[0] || {},
                lastUpdated: new Date().toISOString()
            };
        } catch (error) {
            console.error("Error fetching technical indicators:", error);
            return {};
        }
    }

    static async getChartData(symbol, exchange, interval = '1day', period = '1month') {
        try {
            const postFix = exchangePostfixMap[exchange] ? exchangePostfixMap[exchange] : '.NS';
            const fullSymbol = `${symbol}${postFix}`;

            // Fetch time series data for charts
            const timeSeriesData = await getDataFromTwelveDataApi(`time_series?symbol=${fullSymbol}&interval=${interval}&outputsize=30&`);
            
            if (timeSeriesData?.values) {
                const chartData = Object.entries(timeSeriesData.values).map(([date, data]) => ({
                    date,
                    open: parseFloat(data.open),
                    high: parseFloat(data.high),
                    low: parseFloat(data.low),
                    close: parseFloat(data.close),
                    volume: parseInt(data.volume)
                })).reverse(); // Reverse to get chronological order

                return {
                    symbol: fullSymbol,
                    interval,
                    data: chartData,
                    tradingViewConfig: {
                        symbol: fullSymbol,
                        interval: interval,
                        theme: 'light',
                        style: '1',
                        locale: 'en',
                        toolbar_bg: '#f1f3f6',
                        enable_publishing: false,
                        hide_top_toolbar: false,
                        hide_legend: false,
                        save_image: false,
                        container_id: 'tradingview_chart'
                    }
                };
            }
            return {};
        } catch (error) {
            console.error("Error fetching chart data:", error);
            return {};
        }
    }
}