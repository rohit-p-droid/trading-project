/**
 * IndexCardsGrid Component - Display market indices in a responsive grid
 * Purpose: Show real-time data for major stock indices with live updates
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, RefreshCw, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import { baseApi } from '../../api/base.api';
import { io } from 'socket.io-client';

const IndexCardsGrid = ({ autoRefresh = true, refreshInterval = 45000 }) => {
  const [indices, setIndices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [staleData, setStaleData] = useState(false);
  
  const socketRef = useRef(null);
  const fallbackTimerRef = useRef(null);

  /**
   * Fetch indices data from REST API
   */
  const fetchIndices = async () => {
    try {
      setError(null);
      const response = await baseApi.get('/market/indices');
      
      if (response.data.statusCode === 200) {
        const { data: indicesData, fetchedAt, stale } = response.data.data || {};
        setIndices(Array.isArray(indicesData) ? indicesData : []);
        setLastUpdated(fetchedAt ? new Date(fetchedAt) : new Date());
        setStaleData(stale || false);
      } else {
        throw new Error(response.data.message || 'Failed to fetch indices');
      }
    } catch (err) {
      console.error('Error fetching indices:', err);
      setError(err.message || 'Failed to fetch indices data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Initialize WebSocket connection
   */
  const initializeWebSocket = () => {
    try {
      // Use the backend URL from environment or default
      const wsUrl = import.meta.env.VITE_BASE_API_URL?.replace('/api/v1', '') || 'http://localhost:3000';
      
      socketRef.current = io(wsUrl, {
        transports: ['websocket'],
        timeout: 10000,
      });

      socketRef.current.on('connect', () => {
        console.log('WebSocket connected');
        setWsConnected(true);
        
        // Subscribe to indices channel
        socketRef.current.emit('subscribe', { channel: 'indices' });
      });

      socketRef.current.on('disconnect', () => {
        console.log('WebSocket disconnected');
        setWsConnected(false);
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        setWsConnected(false);
      });

      socketRef.current.on('market_data', (data) => {
        if (data.channel === 'indices' && data.type === 'indices_update') {
          console.log('Received indices update via WebSocket');
          setIndices(Array.isArray(data.data) ? data.data : []);
          setLastUpdated(data.fetchedAt ? new Date(data.fetchedAt) : new Date());
          setStaleData(data.stale || false);
          
          // Reset fallback timer since we got live data
          if (fallbackTimerRef.current) {
            clearTimeout(fallbackTimerRef.current);
          }
          setupFallbackTimer();
        }
      });

      socketRef.current.on('subscribed', (data) => {
        console.log(`Subscribed to channel: ${data.channel}`);
      });

      socketRef.current.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
    }
  };

  /**
   * Setup fallback timer for REST API fetch
   */
  const setupFallbackTimer = () => {
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
    }

    fallbackTimerRef.current = setTimeout(() => {
      console.log('No WebSocket update received, fetching via REST API');
      fetchIndices();
    }, refreshInterval);
  };

  /**
   * Cleanup function
   */
  const cleanup = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  // Initialize on component mount
  useEffect(() => {
    fetchIndices(); // Initial fetch
    
    if (autoRefresh) {
      initializeWebSocket();
      setupFallbackTimer();
    }

    return cleanup;
  }, [autoRefresh, refreshInterval]);

  /**
   * Manual refresh handler
   */
  const handleRefresh = () => {
    setLoading(true);
    fetchIndices();
  };

  /**
   * Format number with appropriate precision
   */
  const formatValue = (value) => {
    if (value >= 1000) {
      return value.toLocaleString('en-IN', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
      });
    }
    return Number(value).toFixed(2);
  };

  /**
   * Get trend indicator component
   */
  const TrendIndicator = ({ change, percent }) => {
    const isPositive = change >= 0;
    const Icon = isPositive ? TrendingUp : TrendingDown;
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600';
    const bgClass = isPositive ? 'bg-green-50' : 'bg-red-50';
    
    return (
      <div className={`flex items-center space-x-1 px-2 py-1 rounded-full ${bgClass}`}>
        <Icon className={`w-4 h-4 ${colorClass}`} />
        <span className={`text-sm font-medium ${colorClass}`}>
          {isPositive ? '+' : ''}{percent.toFixed(2)}%
        </span>
      </div>
    );
  };

  /**
   * Render individual index card
   */
  const IndexCard = ({ index }) => {
    const isPositive = index.change >= 0;
    const changeColorClass = isPositive ? 'text-green-600' : 'text-red-600';

    return (
      <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 p-6 border border-gray-200">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{index.name}</h3>
            <p className="text-sm text-gray-500">{index.exchange}</p>
          </div>
          <TrendIndicator change={index.change} percent={index.percent} />
        </div>

        {/* Current Value */}
        <div className="mb-3">
          <div className="text-2xl font-bold text-gray-900">
            {formatValue(index.last)}
          </div>
          <div className={`text-sm font-medium ${changeColorClass}`}>
            {isPositive ? '+' : ''}{formatValue(index.change)} ({isPositive ? '+' : ''}{index.percent.toFixed(2)}%)
          </div>
        </div>

        {/* Additional Info */}
        <div className="text-xs text-gray-500 space-y-1">
          <div>Previous: {formatValue(index.previousClose)}</div>
          {index.volume > 0 && (
            <div>Volume: {index.volume.toLocaleString('en-IN')}</div>
          )}
        </div>

        {/* Symbol */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs font-mono text-gray-400">{index.symbol}</span>
        </div>
      </div>
    );
  };

  /**
   * Render loading state
   */
  if (loading && indices.length === 0) {
    return (
      <div className="min-h-64 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
          <p className="text-gray-600">Loading market indices...</p>
        </div>
      </div>
    );
  }

  /**
   * Render error state
   */
  if (error && indices.length === 0) {
    return (
      <div className="min-h-64 flex items-center justify-center">
        <div className="text-center text-red-600">
          <AlertCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="font-medium">Error loading indices</p>
          <p className="text-sm text-gray-600 mt-1">{error}</p>
          <button
            onClick={handleRefresh}
            className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Market Indices</h2>
          <p className="text-gray-600 mt-1">Real-time data from major global exchanges</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Connection Status */}
          <div className="flex items-center space-x-1">
            {wsConnected ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-gray-400" />
            )}
            <span className={`text-xs ${wsConnected ? 'text-green-600' : 'text-gray-500'}`}>
              {wsConnected ? 'Live' : 'Offline'}
            </span>
          </div>

          {/* Last Updated */}
          {lastUpdated && (
            <span className="text-sm text-gray-500">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}

          {/* Refresh Button */}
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

      {/* Stale Data Warning */}
      {staleData && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-yellow-600" />
            <span className="text-sm text-yellow-800">
              Showing cached data due to provider issues. Data may be outdated.
            </span>
          </div>
        </div>
      )}

      {/* Indices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {(indices || []).map((index) => (
          <IndexCard key={index.symbol} index={index} />
        ))}
      </div>

      {/* No Data Message */}
      {!loading && (!indices || indices.length === 0) && (
        <div className="text-center py-12">
          <p className="text-gray-500">No indices data available</p>
        </div>
      )}
    </div>
  );
};

export default IndexCardsGrid;
