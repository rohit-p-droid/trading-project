/**
 * OHLC Chart Component - Displays candlestick charts with technical indicators
 * Purpose: Interactive chart with real-time data and indicator overlays
 * Author: AI-Generated
 * Created: 2025-09-21
 */

import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType } from 'lightweight-charts';
import { ChartBarIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';

const OHLCChart = ({ 
  symbol = 'AAPL', 
  interval = '1d', 
  indicators = [], 
  height = 400, 
  className = '' 
}) => {
  const chartContainerRef = useRef();
  const chart = useRef();
  const candlestickSeries = useRef();
  const indicatorSeries = useRef({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [selectedIndicators, setSelectedIndicators] = useState(indicators);
  const [showControls, setShowControls] = useState(false);

  // Available indicators
  const availableIndicators = [
    { key: 'ema:9', name: 'EMA (9)', color: '#2196F3' },
    { key: 'ema:21', name: 'EMA (21)', color: '#FF9800' },
    { key: 'sma:20', name: 'SMA (20)', color: '#4CAF50' },
    { key: 'sma:50', name: 'SMA (50)', color: '#9C27B0' },
    { key: 'rsi:14', name: 'RSI (14)', color: '#F44336', separate: true },
    { key: 'macd:12,26,9', name: 'MACD', color: '#00BCD4', separate: true },
    { key: 'bb:20,2', name: 'Bollinger Bands', color: '#607D8B' }
  ];

  // Fetch OHLC data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const indicatorsQuery = selectedIndicators.length > 0 
        ? `&indicators=${selectedIndicators.join(',')}`
        : '';
      
      const response = await fetch(
        `http://localhost:3000/api/v1/market/${symbol}/ohlc?interval=${interval}${indicatorsQuery}&period=3mo`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch data');
      }

      setData(result.data);
    } catch (err) {
      console.error('Error fetching OHLC data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return;

    chart.current = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#333',
      },
      width: chartContainerRef.current.clientWidth,
      height: height,
      grid: {
        vertLines: { color: '#e1e1e1' },
        horzLines: { color: '#e1e1e1' },
      },
      rightPriceScale: {
        borderColor: '#cccccc',
      },
      timeScale: {
        borderColor: '#cccccc',
        timeVisible: true,
        secondsVisible: false,
      },
      crosshair: {
        mode: 1,
      },
    });

    // Create candlestick series
    candlestickSeries.current = chart.current.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    return () => {
      if (chart.current) {
        chart.current.remove();
      }
    };
  }, [height]);

  // Update chart data
  useEffect(() => {
    if (!data || !chart.current || !candlestickSeries.current) return;

    // Convert timestamp to seconds for lightweight-charts
    const ohlcData = data.data.map(item => ({
      time: Math.floor(item.ts / 1000),
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
    }));

    candlestickSeries.current.setData(ohlcData);

    // Add indicator series
    Object.values(indicatorSeries.current).forEach(series => {
      chart.current.removeSeries(series);
    });
    indicatorSeries.current = {};

    if (selectedIndicators.length > 0) {
      selectedIndicators.forEach((indicator, index) => {
        const indicatorConfig = availableIndicators.find(ind => ind.key === indicator);
        if (!indicatorConfig) return;

        const indicatorKey = indicator.split(':')[0];
        
        if (indicatorKey === 'ema' || indicatorKey === 'sma') {
          // Line series for moving averages
          const series = chart.current.addLineSeries({
            color: indicatorConfig.color,
            lineWidth: 2,
            title: indicatorConfig.name,
          });

          const lineData = data.data
            .map((item, idx) => ({
              time: Math.floor(item.ts / 1000),
              value: item[indicatorKey],
            }))
            .filter(item => item.value !== undefined && !isNaN(item.value));

          series.setData(lineData);
          indicatorSeries.current[indicator] = series;

        } else if (indicatorKey === 'bb') {
          // Bollinger Bands - three lines
          if (data.data[0] && data.data[0].bb) {
            ['upper', 'middle', 'lower'].forEach((band, bandIndex) => {
              const series = chart.current.addLineSeries({
                color: indicatorConfig.color,
                lineWidth: bandIndex === 1 ? 2 : 1,
                lineStyle: bandIndex === 1 ? 0 : 2, // solid for middle, dashed for upper/lower
                title: `${indicatorConfig.name} ${band}`,
              });

              const lineData = data.data
                .map(item => ({
                  time: Math.floor(item.ts / 1000),
                  value: item.bb && item.bb[band],
                }))
                .filter(item => item.value !== undefined && !isNaN(item.value));

              series.setData(lineData);
              indicatorSeries.current[`${indicator}_${band}`] = series;
            });
          }
        }
        // Note: RSI and MACD would need separate chart panes, 
        // which is more complex in lightweight-charts
      });
    }

    // Auto-fit content
    chart.current.timeScale().fitContent();

  }, [data, selectedIndicators]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (chart.current && chartContainerRef.current) {
        chart.current.applyOptions({ 
          width: chartContainerRef.current.clientWidth 
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch data when symbol, interval, or indicators change
  useEffect(() => {
    fetchData();
  }, [symbol, interval, selectedIndicators]);

  // Toggle indicator
  const toggleIndicator = (indicatorKey) => {
    setSelectedIndicators(prev => {
      if (prev.includes(indicatorKey)) {
        return prev.filter(ind => ind !== indicatorKey);
      } else {
        return [...prev, indicatorKey];
      }
    });
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
        <div className="flex items-center justify-center" style={{ height: height }}>
          <div className="flex items-center space-x-2 text-gray-500">
            <ChartBarIcon className="h-6 w-6 animate-pulse" />
            <span>Loading chart data...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
        <div className="flex items-center justify-center" style={{ height: height }}>
          <div className="text-center text-red-600">
            <ChartBarIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="font-medium">Failed to load chart</p>
            <p className="text-sm text-gray-500 mt-1">{error}</p>
            <button 
              onClick={fetchData}
              className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border ${className}`}>
      {/* Chart Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center space-x-3">
          <ChartBarIcon className="h-6 w-6 text-gray-600" />
          <div>
            <h3 className="font-semibold text-gray-900">
              {symbol} - {interval} Chart
            </h3>
            <p className="text-sm text-gray-500">
              {data?.count || 0} data points • {data?.stale ? 'Cached' : 'Live'} data
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setShowControls(!showControls)}
          className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <AdjustmentsHorizontalIcon className="h-5 w-5" />
          <span className="text-sm">Indicators</span>
        </button>
      </div>

      {/* Indicator Controls */}
      {showControls && (
        <div className="p-4 border-b bg-gray-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {availableIndicators.map((indicator) => (
              <label key={indicator.key} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIndicators.includes(indicator.key)}
                  onChange={() => toggleIndicator(indicator.key)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span 
                  className="text-sm font-medium"
                  style={{ color: indicator.color }}
                >
                  {indicator.name}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Chart Container */}
      <div className="p-4">
        <div ref={chartContainerRef} style={{ height: height }} />
      </div>

      {/* Chart Footer */}
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>
            Last updated: {data?.fetchedAt ? new Date(data.fetchedAt).toLocaleString() : 'N/A'}
          </span>
          <span>
            {selectedIndicators.length > 0 
              ? `${selectedIndicators.length} indicator${selectedIndicators.length > 1 ? 's' : ''} active`
              : 'No indicators'
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default OHLCChart;
