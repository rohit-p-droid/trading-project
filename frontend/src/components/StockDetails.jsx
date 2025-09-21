import React, { useState } from "react";
import { useGetStockDetails } from "../hooks/stock.hook";
import { 
    TrendingUpIcon, 
    TrendingDownIcon, 
    DollarSignIcon, 
    BarChart3Icon,
    NewspaperIcon,
    ActivityIcon,
    InfoIcon,
    CalendarIcon,
    ExternalLinkIcon,
    ArrowUpIcon,
    ArrowDownIcon
} from "lucide-react";

const StockDetails = ({ symbol, exchange }) => {
    const [activeTab, setActiveTab] = useState("overview");
    const { data: stockDetails, isLoading, error } = useGetStockDetails(symbol, exchange);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-emerald-600 border-opacity-75"></div>
                <span className="ml-4 text-lg text-gray-600 dark:text-gray-300">Loading stock details...</span>
            </div>
        );
    }

    if (error || !stockDetails) {
        return (
            <div className="text-center p-8 text-red-600 dark:text-red-400">
                <InfoIcon className="h-12 w-12 mx-auto mb-4" />
                <p className="text-lg font-semibold">Failed to load stock details</p>
                <p className="text-sm mt-2">Please try refreshing or select a different stock</p>
            </div>
        );
    }

    const formatNumber = (num) => {
        if (!num) return 'N/A';
        if (typeof num === 'number') {
            if (num >= 1e9) return `₹${(num / 1e9).toFixed(2)}B`;
            if (num >= 1e7) return `₹${(num / 1e7).toFixed(2)}Cr`;
            if (num >= 1e5) return `₹${(num / 1e5).toFixed(2)}L`;
            return num.toLocaleString('en-IN');
        }
        return num;
    };

    const formatPercentage = (num) => {
        if (!num && num !== 0) return 'N/A';
        return `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
    };

    const formatRatio = (num) => {
        if (!num) return 'N/A';
        return typeof num === 'number' ? num.toFixed(2) : num;
    };

    // Extract data from new API structure
    const stockInfo = stockDetails.stockInfo || {};
    const fundamentals = stockDetails.fundamentals || {};
    const technicalIndicators = stockDetails.technicalIndicators || {};
    const chartData = stockDetails.chartData || {};
    const newsData = stockDetails.news || [];

    const tabs = [
        { id: "overview", label: "Overview", icon: BarChart3Icon },
        { id: "fundamentals", label: "Fundamentals", icon: DollarSignIcon },
        { id: "technicals", label: "Technical", icon: ActivityIcon },
        { id: "news", label: "News", icon: NewspaperIcon },
    ];

    const renderPriceCard = () => {
        const isPositive = stockInfo?.change >= 0;
        
        return (
            <div className="bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950/40 dark:to-blue-950/40 rounded-2xl p-8 shadow-lg border border-emerald-100 dark:border-emerald-800/50 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                            {stockInfo?.name}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-300 text-sm">
                            {stockInfo?.symbol} • {stockInfo?.exchange}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="text-xs bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 px-3 py-1 rounded-full font-medium border border-emerald-200 dark:border-emerald-700">
                            {stockInfo?.sector || 'N/A'}
                        </span>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <div className="flex items-baseline gap-3 mb-2">
                            <span className="text-4xl font-bold text-gray-900 dark:text-gray-50">
                                ₹{stockInfo?.currentPrice?.toFixed(2) || 'N/A'}
                            </span>
                            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium border ${
                                isPositive 
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border-green-200 dark:border-green-800' 
                                    : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-200 dark:border-red-800'
                            }`}>
                                {isPositive ? <ArrowUpIcon className="h-4 w-4" /> : <ArrowDownIcon className="h-4 w-4" />}
                                {stockInfo?.change?.toFixed(2) || '0.00'} ({formatPercentage(stockInfo?.changePercent)})
                            </div>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
                            Previous Close: ₹{stockInfo?.previousClose?.toFixed(2) || 'N/A'}
                        </p>
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-300">Day Range</span>
                            <span className="font-medium text-gray-800 dark:text-gray-200">₹{stockInfo?.dayLow?.toFixed(2)} - ₹{stockInfo?.dayHigh?.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-300">52-Week Range</span>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{stockInfo?.fiftyTwoWeekRange || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-300">Volume</span>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{stockInfo?.volume?.toLocaleString('en-IN') || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-300">Market Cap</span>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{formatNumber(stockInfo?.marketCap)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-300">Beta</span>
                            <span className="font-medium text-gray-800 dark:text-gray-200">{formatRatio(stockInfo?.beta)}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderOverview = () => (
        <div className="space-y-6">
            {renderPriceCard()}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <InfoIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        Company Information
                    </h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-sm text-gray-600 dark:text-gray-300">Symbol</span>
                                <p className="font-medium text-gray-800 dark:text-gray-200">{stockDetails.basicInfo?.symbol}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-600 dark:text-gray-300">Currency</span>
                                <p className="font-medium text-gray-800 dark:text-gray-200">{stockDetails.basicInfo?.currency}</p>
                            </div>
                        </div>
                        
                        <div>
                            <span className="text-sm text-gray-600 dark:text-gray-300">Sector</span>
                            <p className="font-medium text-gray-800 dark:text-gray-200">{stockDetails.basicInfo?.sector || 'N/A'}</p>
                        </div>
                        
                        <div>
                            <span className="text-sm text-gray-600 dark:text-gray-300">Industry</span>
                            <p className="font-medium text-gray-800 dark:text-gray-200">{stockDetails.basicInfo?.industry || 'N/A'}</p>
                        </div>
                        
                        {stockDetails.basicInfo?.description && (
                            <div>
                                <span className="text-sm text-gray-600 dark:text-gray-300">Description</span>
                                <p className="text-sm mt-1 text-gray-700 dark:text-gray-300 line-clamp-4">
                                    {stockDetails.basicInfo.description}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <BarChart3Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        Key Metrics
                    </h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">Market Cap</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formatNumber(stockInfo?.marketCap)}</p>
                            </div>
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">P/E Ratio</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.valuation?.peRatio)}</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">EPS</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">₹{formatRatio(fundamentals?.profitability?.earningsPerShare)}</p>
                            </div>
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">Beta</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formatRatio(stockInfo?.beta)}</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">Dividend Yield</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.dividends?.dividendYield * 100)}</p>
                            </div>
                            <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300">ROE</p>
                                <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.profitability?.returnOnEquity * 100)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderFundamentals = () => (
        <div className="space-y-6">
            {/* Valuation Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <DollarSignIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        Valuation Metrics
                    </h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-800/50">
                                <p className="text-sm text-blue-600 dark:text-blue-300 font-medium">P/E Ratio</p>
                                <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">
                                    {formatRatio(fundamentals?.valuation?.peRatio)}
                                </p>
                            </div>
                            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/40 rounded-lg border border-purple-200 dark:border-purple-800/50">
                                <p className="text-sm text-purple-600 dark:text-purple-300 font-medium">PEG Ratio</p>
                                <p className="text-2xl font-bold text-purple-800 dark:text-purple-200">
                                    {formatRatio(fundamentals?.valuation?.pegRatio)}
                                </p>
                            </div>
                        </div>
                        
                        <div className="space-y-3">
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Price to Book</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.valuation?.priceToBook)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Price to Sales</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.valuation?.priceToSales)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Enterprise Value</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatNumber(fundamentals?.valuation?.enterpriseValue)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">EV/EBITDA</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.valuation?.evToEbitda)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profitability Metrics */}
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Profitability</h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-green-50 dark:bg-green-950/40 rounded-lg border border-green-200 dark:border-green-800/50">
                                <p className="text-sm text-green-600 dark:text-green-300 font-medium">ROE</p>
                                <p className="text-2xl font-bold text-green-800 dark:text-green-200">
                                    {formatPercentage(fundamentals?.profitability?.returnOnEquity * 100)}
                                </p>
                            </div>
                            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/40 rounded-lg border border-orange-200 dark:border-orange-800/50">
                                <p className="text-sm text-orange-600 dark:text-orange-300 font-medium">ROA</p>
                                <p className="text-2xl font-bold text-orange-800 dark:text-orange-200">
                                    {formatPercentage(fundamentals?.profitability?.returnOnAssets * 100)}
                                </p>
                            </div>
                        </div>
                        
                        <div className="space-y-3">
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Gross Margin</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.profitability?.grossMargins * 100)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Operating Margin</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.profitability?.operatingMargins * 100)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Net Margin</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.profitability?.profitMargins * 100)}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">EPS</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(fundamentals?.profitability?.earningsPerShare)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Financial Health and Growth */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Financial Health</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Total Cash</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatNumber(fundamentals?.financial?.totalCash)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Total Debt</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatNumber(fundamentals?.financial?.totalDebt)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Current Ratio</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.financial?.currentRatio)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Debt to Equity</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatRatio(fundamentals?.financial?.debtToEquity)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Free Cash Flow</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatNumber(fundamentals?.financial?.freeCashflow)}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Growth & Dividends</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Revenue Growth</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.growth?.revenueGrowth * 100)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Earnings Growth</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.growth?.earningsGrowth * 100)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Dividend Yield</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.dividends?.dividendYield * 100)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Dividend Rate</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(fundamentals?.dividends?.dividendRate)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">Payout Ratio</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">{formatPercentage(fundamentals?.dividends?.payoutRatio * 100)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Analyst Recommendations */}
            {fundamentals?.analyst && (
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Analyst Recommendations</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg border border-indigo-200 dark:border-indigo-800/50">
                            <p className="text-sm text-indigo-600 dark:text-indigo-300 font-medium">Recommendation</p>
                            <p className="text-xl font-bold text-indigo-800 dark:text-indigo-200 capitalize">
                                {fundamentals.analyst.recommendationKey || 'N/A'}
                            </p>
                        </div>
                        <div className="text-center p-4 bg-cyan-50 dark:bg-cyan-950/40 rounded-lg border border-cyan-200 dark:border-cyan-800/50">
                            <p className="text-sm text-cyan-600 dark:text-cyan-300 font-medium">Target Price</p>
                            <p className="text-xl font-bold text-cyan-800 dark:text-cyan-200">
                                ₹{formatRatio(fundamentals.analyst.targetMeanPrice)}
                            </p>
                        </div>
                        <div className="text-center p-4 bg-teal-50 dark:bg-teal-950/40 rounded-lg border border-teal-200 dark:border-teal-800/50">
                            <p className="text-sm text-teal-600 dark:text-teal-300 font-medium">Analysts</p>
                            <p className="text-xl font-bold text-teal-800 dark:text-teal-200">
                                {fundamentals.analyst.numberOfAnalystOpinions || 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    const renderTechnicals = () => (
        <div className="space-y-6">
            {/* Technical Overview and Momentum */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100 flex items-center gap-2">
                        <ActivityIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        Technical Overview
                    </h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-800/50">
                                <p className="text-sm text-blue-600 dark:text-blue-300 font-medium">Trend</p>
                                <div className="flex items-center justify-center gap-2 mt-2">
                                    {technicalIndicators?.trend?.direction === 'bullish' ? 
                                        <TrendingUpIcon className="h-6 w-6 text-green-600 dark:text-green-400" /> : 
                                        technicalIndicators?.trend?.direction === 'bearish' ?
                                        <TrendingDownIcon className="h-6 w-6 text-red-600 dark:text-red-400" /> :
                                        <ActivityIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
                                    }
                                    <span className={`font-bold text-lg capitalize ${
                                        technicalIndicators?.trend?.direction === 'bullish' ? 'text-green-600 dark:text-green-400' :
                                        technicalIndicators?.trend?.direction === 'bearish' ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'
                                    }`}>
                                        {technicalIndicators?.trend?.direction || 'neutral'}
                                    </span>
                                </div>
                            </div>
                            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/40 rounded-lg border border-purple-200 dark:border-purple-800/50">
                                <p className="text-sm text-purple-600 dark:text-purple-300 font-medium">Volatility</p>
                                <p className="text-2xl font-bold text-purple-800 dark:text-purple-200 capitalize">
                                    {technicalIndicators?.volatility || 'N/A'}
                                </p>
                            </div>
                        </div>
                        
                        <div className="space-y-3">
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Support Level</span>
                                <span className="font-semibold text-green-600 dark:text-green-400">₹{technicalIndicators?.support?.toFixed(2) || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Resistance Level</span>
                                <span className="font-semibold text-red-600 dark:text-red-400">₹{technicalIndicators?.resistance?.toFixed(2) || 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Momentum Indicators */}
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Momentum Indicators</h3>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg border border-indigo-200 dark:border-indigo-800/50">
                                <p className="text-sm text-indigo-600 dark:text-indigo-300 font-medium">RSI (14)</p>
                                <p className="text-2xl font-bold text-indigo-800 dark:text-indigo-200">
                                    {formatRatio(technicalIndicators?.momentum?.rsi)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {technicalIndicators?.momentum?.rsi > 70 ? 'Overbought' : 
                                     technicalIndicators?.momentum?.rsi < 30 ? 'Oversold' : 'Neutral'}
                                </p>
                            </div>
                            <div className="text-center p-4 bg-cyan-50 dark:bg-cyan-950/40 rounded-lg border border-cyan-200 dark:border-cyan-800/50">
                                <p className="text-sm text-cyan-600 dark:text-cyan-300 font-medium">ADX</p>
                                <p className="text-2xl font-bold text-cyan-800 dark:text-cyan-200">
                                    {formatRatio(technicalIndicators?.momentum?.adx)}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {technicalIndicators?.momentum?.adx > 25 ? 'Strong Trend' : 'Weak Trend'}
                                </p>
                            </div>
                        </div>
                        
                        {/* MACD */}
                        {technicalIndicators?.momentum?.macd && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300 font-medium mb-2">MACD</p>
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">MACD</p>
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                                            {formatRatio(technicalIndicators.momentum.macd.macd)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Signal</p>
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                                            {formatRatio(technicalIndicators.momentum.macd.signal)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Histogram</p>
                                        <p className={`font-semibold ${
                                            technicalIndicators.momentum.macd.histogram > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                        }`}>
                                            {formatRatio(technicalIndicators.momentum.macd.histogram)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Stochastic */}
                        {technicalIndicators?.momentum?.stochastic && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300 font-medium mb-2">Stochastic</p>
                                <div className="grid grid-cols-2 gap-3 text-center">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">%K</p>
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                                            {formatRatio(technicalIndicators.momentum.stochastic.k)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">%D</p>
                                        <p className="font-semibold text-gray-800 dark:text-gray-200">
                                            {formatRatio(technicalIndicators.momentum.stochastic.d)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Moving Averages and Volume */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Moving Averages</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">SMA 20</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators?.movingAverages?.sma20)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">SMA 50</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators?.movingAverages?.sma50)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">SMA 200</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators?.movingAverages?.sma200)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">EMA 12</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators?.movingAverages?.ema12)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                            <span className="text-gray-600 dark:text-gray-300">EMA 26</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators?.movingAverages?.ema26)}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Volume & Bollinger Bands</h3>
                    <div className="space-y-4">
                        <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/40 rounded-lg border border-orange-200 dark:border-orange-800/50">
                            <p className="text-sm text-orange-600 dark:text-orange-300 font-medium">Volume Ratio</p>
                            <p className="text-2xl font-bold text-orange-800 dark:text-orange-200">
                                {technicalIndicators?.volume?.ratio || 'N/A'}x
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">vs Average Volume</p>
                        </div>
                        
                        {/* Bollinger Bands */}
                        {technicalIndicators?.bollingerBands && (
                            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <p className="text-sm text-gray-600 dark:text-gray-300 font-medium mb-3">Bollinger Bands</p>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-300 text-sm">Upper</span>
                                        <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators.bollingerBands.upper)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-300 text-sm">Middle</span>
                                        <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators.bollingerBands.middle)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-300 text-sm">Lower</span>
                                        <span className="font-semibold text-gray-800 dark:text-gray-200">₹{formatRatio(technicalIndicators.bollingerBands.lower)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <div className="space-y-3">
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Current Volume</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {technicalIndicators?.volume?.current?.toLocaleString('en-IN') || 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
                                <span className="text-gray-600 dark:text-gray-300">Average Volume</span>
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {technicalIndicators?.volume?.average?.toLocaleString('en-IN') || 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trading Signals */}
            {technicalIndicators?.signals && technicalIndicators.signals.length > 0 && (
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Trading Signals</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {technicalIndicators.signals.map((signal, index) => (
                            <div key={index} className={`p-4 rounded-lg border ${
                                signal.type === 'overbought' ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/50' :
                                signal.type === 'oversold' ? 'bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-800/50' :
                                'bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200 dark:border-yellow-800/50'
                            }`}>
                                <p className={`text-sm font-medium ${
                                    signal.type === 'overbought' ? 'text-red-600 dark:text-red-300' :
                                    signal.type === 'oversold' ? 'text-green-600 dark:text-green-300' :
                                    'text-yellow-600 dark:text-yellow-300'
                                }`}>
                                    {signal.indicator} - {signal.type}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Value: {signal.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );

    const renderNews = () => (
        <div className="space-y-6">{newsData && newsData.length > 0 ? (
                <div className="grid gap-6">
                    {newsData.map((article, index) => (
                        <div key={index} className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700/50">
                            <div className="flex items-start justify-between mb-3">
                                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 line-clamp-2 flex-1 mr-4">
                                    {article.title}
                                </h3>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                                        article.sentiment === 'positive' ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 border-green-200 dark:border-green-800' :
                                        article.sentiment === 'negative' ? 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800' :
                                        'bg-gray-100 dark:bg-gray-700/50 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                                    }`}>
                                        {article.sentiment || 'neutral'}
                                    </span>
                                    {article.url && article.url !== '#' && (
                                        <a 
                                            href={article.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                        >
                                            <ExternalLinkIcon className="h-4 w-4" />
                                        </a>
                                    )}
                                </div>
                            </div>
                            
                            {article.summary && (
                                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-3">
                                    {article.summary}
                                </p>
                            )}
                            
                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded border border-gray-200 dark:border-gray-600">
                                        <CalendarIcon className="h-3 w-3" />
                                        {new Date(article.publishedDate).toLocaleDateString()}
                                    </span>
                                    <span className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded border border-gray-200 dark:border-gray-600">
                                        <NewspaperIcon className="h-3 w-3" />
                                        {article.source}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-xl p-12 text-center shadow-lg border border-gray-100 dark:border-gray-700/50">
                    <NewspaperIcon className="h-16 w-16 mx-auto mb-4 text-gray-400 dark:text-gray-500" />
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-2">No News Available</h3>
                    <p className="text-gray-500 dark:text-gray-400">No recent news articles found for this stock.</p>
                </div>
            )}
        </div>
    );

    return (
        <div className="p-6">
            {/* Tab Navigation */}
            <div className="flex space-x-1 mb-8 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 flex-1 justify-center ${
                            activeTab === tab.id
                                ? 'bg-white dark:bg-gray-700 text-emerald-600 dark:text-emerald-400 shadow-lg'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                        }`}
                    >
                        <tab.icon className="h-5 w-5" />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div>
                {activeTab === "overview" && renderOverview()}
                {activeTab === "fundamentals" && renderFundamentals()}
                {activeTab === "technicals" && renderTechnicals()}
                {activeTab === "news" && renderNews()}
            </div>
        </div>
    );
};

export default StockDetails;
