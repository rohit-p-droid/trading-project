/**
 * TopMovers Component - Display top gainers and losers
 * Purpose: React component to show market's top performing stocks
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle, Shield, CheckCircle, Info } from 'lucide-react';
import { marketApi } from '../api/market.api';

const TopMovers = ({ limit = 5, autoRefresh = true, refreshInterval = 60000 }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  /**
   * Fetch top movers data
   */
  const fetchTopMovers = async () => {
    try {
      setError(null);
      const response = await marketApi.getTopMovers({ limit });
      
      if (response.statusCode === 200) {
        setData(response.data); // Now the actual data is in 'data' field
        setLastUpdated(new Date());
      } else {
        throw new Error(response.message || 'Failed to fetch data');
      }
    } catch (err) {
      console.error('Error fetching top movers:', err);
      setError(err.message || 'Failed to fetch top movers data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Manual refresh handler
   */
  const handleRefresh = () => {
    setLoading(true);
    fetchTopMovers();
  };

  // Initial fetch and auto-refresh setup
  useEffect(() => {
    fetchTopMovers();

    let intervalId;
    if (autoRefresh) {
      intervalId = setInterval(fetchTopMovers, refreshInterval);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [limit, autoRefresh, refreshInterval]);

  /**
   * Format percentage change with color coding
   */
  const formatPercentage = (percent) => {
    const isPositive = percent >= 0;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    const sign = isPositive ? '+' : '';
    
    return (
      <span className={`font-semibold ${colorClass}`}>
        {sign}{percent.toFixed(2)}%
      </span>
    );
  };

  /**
   * Format currency values
   */
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(value);
  };

  /**
   * Format volume numbers
   */
  const formatVolume = (volume) => {
    if (volume >= 10000000) {
      return `${(volume / 10000000).toFixed(1)}Cr`;
    } else if (volume >= 100000) {
      return `${(volume / 100000).toFixed(1)}L`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(1)}K`;
    }
    return volume.toString();
  };

  /**
   * Validation Badge Component - Shows data quality and validation status
   */
  const ValidationBadge = ({ stock }) => {
    const isValidated = stock.reconciled && stock.consensus;
    const validationScore = stock.sources?.length || 1;
    
    if (isValidated) {
      return (
        <div className="flex items-center space-x-1">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-xs font-medium text-green-600">Verified</span>
        </div>
      );
    }
    
    return (
      <div className="flex items-center space-x-1">
        <AlertCircle className="w-4 h-4 text-yellow-500" />
        <span className="text-xs font-medium text-yellow-600">Single Source</span>
      </div>
    );
  };

  /**
   * Consensus Indicator Component - Shows multi-source consensus
   */
  const ConsensusIndicator = ({ stock }) => {
    const consensusCount = stock.sources?.length || 1;
    const hasConsensus = stock.consensus;
    
    return (
      <div className="flex items-center space-x-1" title={`Data from ${consensusCount} source(s)`}>
        {hasConsensus ? (
          <CheckCircle className="w-4 h-4 text-green-500" />
        ) : (
          <Info className="w-4 h-4 text-gray-400" />
        )}
        <span className="text-xs text-gray-600">{consensusCount} source{consensusCount > 1 ? 's' : ''}</span>
      </div>
    );
  };

  /**
   * Data Source Info Component - Shows source details
   */
  const DataSourceInfo = ({ stock }) => {
    if (!stock.sources || stock.sources.length === 0) {
      return (
        <span className="text-xs text-gray-500">
          Source: {stock.source || 'Unknown'}
        </span>
      );
    }
    
    return (
      <div className="text-xs text-gray-500">
        Sources: {stock.sources.map(s => s.source).join(', ')}
      </div>
    );
  };

  /**
   * Render stock row with enhanced validation features
   */
  const renderStockRow = (stock, index) => (
    <tr key={stock.symbol} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
      <td className="px-4 py-3 text-sm font-medium text-gray-900">
        <div className="flex flex-col space-y-1">
          <span>{stock.symbol}</span>
          <ValidationBadge stock={stock} />
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs">
        <div className="flex flex-col space-y-1">
          <span className="truncate" title={stock.name}>{stock.name}</span>
          <ConsensusIndicator stock={stock} />
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-900 text-right">
        {formatCurrency(stock.last)}
      </td>
      <td className="px-4 py-3 text-sm text-right">
        {formatPercentage(stock.percent)}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 text-right">
        <div className="flex flex-col space-y-1 items-end">
          <span>{formatVolume(stock.volume)}</span>
          <DataSourceInfo stock={stock} />
        </div>
      </td>
    </tr>
  );

  /**
   * Render loading state
   */
  if (loading && !data) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600">Loading top movers...</span>
        </div>
      </div>
    );
  }

  /**
   * Render error state
   */
  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center h-64 text-red-600">
          <AlertCircle className="w-8 h-8" />
          <div className="ml-3">
            <p className="font-medium">Error loading data</p>
            <p className="text-sm text-gray-600">{error}</p>
            <button
              onClick={handleRefresh}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <h2 className="text-xl font-semibold text-gray-900">Market Movers</h2>
            {data?.validated && (
              <div className="flex items-center space-x-1 px-2 py-1 bg-green-100 rounded-full">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="text-xs font-medium text-green-700">Multi-Source Validated</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            {lastUpdated && (
              <span className="text-sm text-gray-500">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50"
              title="Refresh data"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
        {/* Top Gainers */}
        <div>
          <div className="flex items-center mb-4">
            <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Top Gainers</h3>
          </div>
          
          {data?.gainers?.length > 0 ? (
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Symbol
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Change
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Volume
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.gainers.map((stock, index) => renderStockRow(stock, index))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No gainers data available
            </div>
          )}
        </div>

        {/* Top Losers */}
        <div>
          <div className="flex items-center mb-4">
            <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Top Losers</h3>
          </div>
          
          {data?.losers?.length > 0 ? (
            <div className="overflow-hidden rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Symbol
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Change
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Volume
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.losers.map((stock, index) => renderStockRow(stock, index))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No losers data available
            </div>
          )}
        </div>
      </div>

      {/* Footer with enhanced validation info */}
      {data && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 text-sm text-gray-600">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <span>
                Showing top {limit} stocks in each category
              </span>
              {data.validated && data.validationScore && (
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4 text-green-600" />
                  <span className="text-green-600 font-medium">
                    Validated: {data.validationScore.gainers + data.validationScore.losers} stocks
                  </span>
                </div>
              )}
            </div>
            {data.lastUpdated && (
              <span>
                Data updated: {new Date(data.lastUpdated).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TopMovers;
