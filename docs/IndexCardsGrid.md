# IndexCardsGrid Component Documentation

## Overview

The `IndexCardsGrid` component provides a responsive grid layout for displaying real-time market indices data. It features WebSocket integration for live updates, responsive design, trend indicators, and automatic fallback to REST API calls.

## Features

- **Real-time Updates**: WebSocket connection with automatic reconnection
- **Responsive Design**: Adapts to different screen sizes
- **Visual Indicators**: Color-coded trend indicators and icons
- **Error Handling**: Graceful degradation with error states
- **Performance**: Optimized rendering and data updates
- **Accessibility**: Proper ARIA labels and semantic markup

## Usage

### Basic Implementation

```jsx
import IndexCardsGrid from './components/IndexCardsGrid';

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50">
      <h1 className="text-3xl font-bold text-center py-8">
        Market Indices Dashboard
      </h1>
      <IndexCardsGrid />
    </div>
  );
}
```

### With Container

```jsx
import IndexCardsGrid from './components/IndexCardsGrid';

function MarketOverview() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Live Market Indices
          </h2>
          <p className="mt-4 text-xl text-gray-600">
            Real-time data updates every 30 seconds
          </p>
        </div>
        <IndexCardsGrid />
      </div>
    </section>
  );
}
```

## Component Structure

### State Management

```javascript
const [indices, setIndices] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);
const [wsConnected, setWsConnected] = useState(false);
const [lastUpdate, setLastUpdate] = useState(null);
```

### WebSocket Integration

```javascript
useEffect(() => {
  const socket = io();
  
  socket.on('connect', () => {
    setWsConnected(true);
    setError(null);
  });
  
  socket.on('indices:live', (update) => {
    setIndices(update.data.indices);
    setLastUpdate(new Date().toLocaleTimeString());
    setLoading(false);
  });
  
  socket.on('disconnect', () => {
    setWsConnected(false);
  });
  
  return () => socket.disconnect();
}, []);
```

### REST API Fallback

```javascript
useEffect(() => {
  const fallbackTimer = setInterval(() => {
    if (!wsConnected && !loading) {
      fetchIndicesData();
    }
  }, 30000);
  
  return () => clearInterval(fallbackTimer);
}, [wsConnected, loading]);
```

## Data Structure

### Index Object Format

```javascript
{
  symbol: "^NSEI",           // Unique identifier
  name: "NIFTY 50",          // Display name
  last: 19650.25,            // Current price
  change: 61.75,             // Price change
  percent: 0.32,             // Percentage change
  previousClose: 19588.50,   // Previous close price
  volume: 245678900,         // Trading volume
  exchange: "NSE"            // Exchange name
}
```

### Update Message Format

```javascript
{
  type: "indices_update",
  data: {
    indices: [...],          // Array of index objects
    fetchedAt: "...",        // ISO timestamp
    stale: false,            // Data freshness indicator
    cacheTTL: 30             // Cache time-to-live
  },
  timestamp: "..."           // Update timestamp
}
```

## Visual Design

### Grid Layout

- **Desktop**: 3 columns with equal spacing
- **Tablet**: 2 columns with responsive margins
- **Mobile**: 1 column with full width

### Card Design

```jsx
<div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
  {/* Header */}
  <div className="flex items-center justify-between mb-4">
    <h3 className="text-lg font-semibold text-gray-900">
      {index.name}
    </h3>
    <TrendingUp className="h-5 w-5 text-green-500" />
  </div>
  
  {/* Price Data */}
  <div className="space-y-2">
    <div className="text-2xl font-bold text-gray-900">
      {formatPrice(index.last)}
    </div>
    <div className="flex items-center space-x-2">
      <span className="text-green-600 font-medium">
        +{formatPrice(index.change)}
      </span>
      <span className="text-green-600">
        ({formatPercent(index.percent)}%)
      </span>
    </div>
  </div>
  
  {/* Footer */}
  <div className="mt-4 text-sm text-gray-500">
    Volume: {formatVolume(index.volume)}
  </div>
</div>
```

### Color Coding

- **Positive Change**: Green text and green trend icon
- **Negative Change**: Red text and red trend icon
- **No Change**: Gray text and neutral icon
- **Stale Data**: Yellow border and warning indicator

## Utility Functions

### Price Formatting

```javascript
const formatPrice = (price) => {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(price);
};
```

### Percentage Formatting

```javascript
const formatPercent = (percent) => {
  return percent.toFixed(2);
};
```

### Volume Formatting

```javascript
const formatVolume = (volume) => {
  if (volume >= 1e9) {
    return (volume / 1e9).toFixed(1) + 'B';
  } else if (volume >= 1e6) {
    return (volume / 1e6).toFixed(1) + 'M';
  } else if (volume >= 1e3) {
    return (volume / 1e3).toFixed(1) + 'K';
  }
  return volume.toString();
};
```

## Error States

### Connection Error

```jsx
{error && (
  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
    <div className="flex items-center">
      <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
      <span className="text-red-700">
        Failed to load indices data. Retrying...
      </span>
    </div>
  </div>
)}
```

### WebSocket Disconnected

```jsx
{!wsConnected && !loading && (
  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
    <div className="flex items-center">
      <Wifi className="h-5 w-5 text-yellow-500 mr-2" />
      <span className="text-yellow-700">
        Real-time connection lost. Using fallback updates.
      </span>
    </div>
  </div>
)}
```

### Loading State

```jsx
{loading && (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {[...Array(6)].map((_, index) => (
      <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
      </div>
    ))}
  </div>
)}
```

## Performance Optimizations

### Memoization

```javascript
const MemoizedIndexCard = React.memo(({ index }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Card content */}
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.index.last === nextProps.index.last &&
    prevProps.index.change === nextProps.index.change
  );
});
```

### Update Optimization

```javascript
const updateIndices = useCallback((newIndices) => {
  setIndices(prevIndices => {
    const hasChanges = newIndices.some((newIndex, i) => {
      const prevIndex = prevIndices[i];
      return !prevIndex || prevIndex.last !== newIndex.last;
    });
    
    return hasChanges ? newIndices : prevIndices;
  });
}, []);
```

## Accessibility Features

### ARIA Labels

```jsx
<div 
  className="bg-white rounded-lg shadow-md p-6"
  role="article"
  aria-label={`${index.name} stock index`}
>
  <h3 
    className="text-lg font-semibold"
    id={`index-${index.symbol}`}
  >
    {index.name}
  </h3>
  
  <div 
    className="text-2xl font-bold"
    aria-labelledby={`index-${index.symbol}`}
    aria-describedby={`change-${index.symbol}`}
  >
    {formatPrice(index.last)}
  </div>
  
  <div 
    id={`change-${index.symbol}`}
    aria-live="polite"
  >
    {index.change >= 0 ? 'Up' : 'Down'} {formatPrice(Math.abs(index.change))}
  </div>
</div>
```

### Keyboard Navigation

```jsx
<div 
  className="bg-white rounded-lg shadow-md p-6"
  tabIndex="0"
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleIndexClick(index);
    }
  }}
>
  {/* Card content */}
</div>
```

## Testing

### Unit Tests

```javascript
import { render, screen } from '@testing-library/react';
import IndexCardsGrid from './IndexCardsGrid';

test('renders loading state initially', () => {
  render(<IndexCardsGrid />);
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
});

test('displays indices data correctly', async () => {
  const mockIndices = [
    {
      symbol: '^NSEI',
      name: 'NIFTY 50',
      last: 19650.25,
      change: 61.75,
      percent: 0.32
    }
  ];
  
  // Mock WebSocket data
  render(<IndexCardsGrid />);
  
  // Wait for data to load
  await waitFor(() => {
    expect(screen.getByText('NIFTY 50')).toBeInTheDocument();
    expect(screen.getByText('19,650.25')).toBeInTheDocument();
  });
});
```

### Integration Tests

```javascript
test('WebSocket integration works correctly', async () => {
  const mockSocket = {
    on: jest.fn(),
    disconnect: jest.fn()
  };
  
  io.mockReturnValue(mockSocket);
  
  render(<IndexCardsGrid />);
  
  expect(mockSocket.on).toHaveBeenCalledWith('connect', expect.any(Function));
  expect(mockSocket.on).toHaveBeenCalledWith('indices:live', expect.any(Function));
});
```

## Customization Options

### Theme Variants

```jsx
// Dark theme variant
<IndexCardsGrid 
  theme="dark"
  className="bg-gray-900"
/>

// Compact variant
<IndexCardsGrid 
  variant="compact"
  showVolume={false}
/>
```

### Custom Styling

```jsx
// Custom card styling
<IndexCardsGrid 
  cardClassName="border-2 border-blue-200 hover:border-blue-400"
  headerClassName="text-blue-800"
/>
```

### Event Handlers

```jsx
<IndexCardsGrid 
  onIndexClick={(index) => navigate(`/indices/${index.symbol}`)}
  onError={(error) => toast.error(error.message)}
  onUpdate={(indices) => analytics.track('indices_updated')}
/>
```

## Browser Support

- **Chrome**: 88+
- **Firefox**: 85+
- **Safari**: 14+
- **Edge**: 88+
- **Mobile**: iOS 14+, Android 8+

## Dependencies

```json
{
  "react": "^18.2.0",
  "socket.io-client": "^4.7.2",
  "lucide-react": "^0.263.1",
  "tailwindcss": "^3.3.0"
}
```

## Migration Guide

### From v1.0 to v2.0

```javascript
// Old usage
<IndexCardsGrid 
  refreshInterval={30000}
  showConnectionStatus={true}
/>

// New usage (automatic WebSocket with fallback)
<IndexCardsGrid />
```

### Breaking Changes

- Removed `refreshInterval` prop (now automatic)
- Changed `connectionStatus` to internal state
- Updated data structure for better performance
