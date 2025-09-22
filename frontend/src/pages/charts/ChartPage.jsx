/**
 * Chart Page - Displays OHLC charts with symbol selection and interval controls
 * Purpose: Interactive charting interface for technical analysis
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { useState, useEffect } from 'react';
import { MagnifyingGlassIcon, ClockIcon } from '@heroicons/react/24/outline';
import OHLCChart from '../../components/charts/OHLCChart';

const ChartPage = () => {
  const [symbol, setSymbol] = useState('AAPL');
  const [interval, setInterval] = useState('1d');
  const [searchTerm, setSearchTerm] = useState('');
  const [supportedIntervals, setSupportedIntervals] = useState([]);

  // Popular symbols for quick selection
  const popularSymbols = [
    { symbol: 'AAPL', name: 'Apple Inc.' },
    { symbol: 'MSFT', name: 'Microsoft Corporation' },
    { symbol: 'GOOGL', name: 'Alphabet Inc.' },
    { symbol: 'AMZN', name: 'Amazon.com Inc.' },
    { symbol: 'TSLA', name: 'Tesla Inc.' },
    { symbol: 'NVDA', name: 'NVIDIA Corporation' },
    { symbol: 'META', name: 'Meta Platforms Inc.' },
    { symbol: 'NFLX', name: 'Netflix Inc.' },
    { symbol: '^GSPC', name: 'S&P 500' },
    { symbol: '^DJI', name: 'Dow Jones' },
    { symbol: '^IXIC', name: 'NASDAQ' },
    { symbol: '^NSEI', name: 'NIFTY 50' }
  ];

  // Fetch supported intervals
  useEffect(() => {
    const fetchIntervals = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/v1/market/intervals');
        const result = await response.json();
        if (result.success) {
          setSupportedIntervals(result.data.intervals);
        }
      } catch (error) {
        console.error('Failed to fetch intervals:', error);
        // Fallback intervals
        setSupportedIntervals(['1m', '5m', '15m', '1h', '1d', '1wk']);
      }
    };

    fetchIntervals();
  }, []);

  // Handle symbol search
  const handleSymbolSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setSymbol(searchTerm.trim().toUpperCase());
      setSearchTerm('');
    }
  };

  // Get interval display name
  const getIntervalName = (intervalCode) => {
    const intervalNames = {
      '1m': '1 Minute',
      '5m': '5 Minutes', 
      '15m': '15 Minutes',
      '1h': '1 Hour',
      '1d': '1 Day',
      '1wk': '1 Week'
    };
    return intervalNames[intervalCode] || intervalCode;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-2xl font-bold text-gray-900">Technical Charts</h1>
              <p className="text-gray-600">Interactive candlestick charts with technical indicators</p>
            </div>

            {/* Controls */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              {/* Symbol Search */}
              <form onSubmit={handleSymbolSubmit} className="flex">
                <div className="relative">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter symbol (e.g., AAPL)"
                    className="w-40 pl-10 pr-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition-colors"
                >
                  Load
                </button>
              </form>

              {/* Interval Selector */}
              <div className="relative">
                <select
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                  className="appearance-none w-32 pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {supportedIntervals.map((intervalCode) => (
                    <option key={intervalCode} value={intervalCode}>
                      {getIntervalName(intervalCode)}
                    </option>
                  ))}
                </select>
                <ClockIcon className="h-5 w-5 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Popular Symbols */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Popular Symbols</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {popularSymbols.map((stock) => (
              <button
                key={stock.symbol}
                onClick={() => setSymbol(stock.symbol)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  symbol === stock.symbol
                    ? 'bg-blue-50 border-blue-200 text-blue-900'
                    : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="font-medium text-sm">{stock.symbol}</div>
                <div className="text-xs text-gray-500 mt-1 truncate">{stock.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Chart */}
        <div className="mb-8">
          <OHLCChart 
            symbol={symbol}
            interval={interval}
            height={500}
            className="w-full"
            indicators={['ema:9', 'sma:20']} // Default indicators
          />
        </div>

        {/* Secondary Charts */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Chart with RSI */}
          <OHLCChart 
            symbol={symbol}
            interval={interval}
            height={350}
            className="w-full"
            indicators={['rsi:14']}
          />

          {/* Chart with Bollinger Bands */}
          <OHLCChart 
            symbol={symbol}
            interval={interval}
            height={350}
            className="w-full"
            indicators={['bb:20,2']}
          />
        </div>

        {/* Information Section */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Technical Analysis Features</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Chart Types</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Candlestick (OHLC) charts</li>
                <li>• Real-time data updates</li>
                <li>• Multiple time intervals</li>
                <li>• Interactive zoom & pan</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Technical Indicators</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Exponential Moving Average (EMA)</li>
                <li>• Simple Moving Average (SMA)</li>
                <li>• Relative Strength Index (RSI)</li>
                <li>• Bollinger Bands</li>
                <li>• MACD (coming soon)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Data Sources</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Yahoo Finance API</li>
                <li>• Real-time price updates</li>
                <li>• Historical data</li>
                <li>• Global market coverage</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartPage;
