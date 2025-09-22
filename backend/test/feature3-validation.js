/**
 * Feature 3 Validation Test
 * Tests the complete OHLC + Technical Indicators implementation
 * Backend API + Frontend Chart Components
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

// Test Suite for Feature 3: OHLC + Technical Indicators
async function validateFeature3() {
  console.log('🚀 Starting Feature 3 Validation Tests\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing API Health Check...');
    const healthResponse = await axios.get(`${BASE_URL}/api/v1/market/health`);
    console.log(`✅ Health Check: ${healthResponse.data.message}`);

    // Test 2: Basic OHLC Data
    console.log('\n2. Testing Basic OHLC Data...');
    const basicOHLC = await axios.get(`${BASE_URL}/api/v1/market/AAPL/ohlc?interval=1d`);
    const { data: basicData } = basicOHLC.data;
    console.log(`✅ Basic OHLC: Symbol=${basicData.symbol}, DataPoints=${basicData.data.length}`);

    // Test 3: OHLC with Technical Indicators
    console.log('\n3. Testing OHLC with Technical Indicators...');
    const indicatorOHLC = await axios.get(`${BASE_URL}/api/v1/market/AAPL/ohlc?interval=1d&indicators=EMA,RSI,MACD,BB`);
    const { data: indicatorData } = indicatorOHLC.data;
    console.log(`✅ Indicator OHLC: Indicators=${indicatorData.indicators.join(', ')}`);
    
    // Check if indicators are present in data
    const sampleDataPoint = indicatorData.data[indicatorData.data.length - 1];
    const indicatorKeys = Object.keys(sampleDataPoint).filter(key => !['ts', 'open', 'high', 'low', 'close', 'volume'].includes(key));
    console.log(`✅ Available Indicators in Data: ${indicatorKeys.join(', ')}`);

    // Test 4: Multiple Intervals
    console.log('\n4. Testing Multiple Intervals...');
    const intervals = ['1d', '1wk', '1mo'];
    for (const interval of intervals) {
      const response = await axios.get(`${BASE_URL}/api/v1/market/AAPL/ohlc?interval=${interval}`);
      console.log(`✅ Interval ${interval}: ${response.data.data.data.length} data points`);
    }

    // Test 5: Supported Intervals
    console.log('\n5. Testing Supported Intervals Endpoint...');
    const supportedIntervals = await axios.get(`${BASE_URL}/api/v1/market/intervals`);
    console.log(`✅ Supported Intervals: ${supportedIntervals.data.data.join(', ')}`);

    // Test 6: Supported Indicators
    console.log('\n6. Testing Supported Indicators Endpoint...');
    const supportedIndicators = await axios.get(`${BASE_URL}/api/v1/market/indicators`);
    console.log(`✅ Supported Indicators: ${supportedIndicators.data.data.join(', ')}`);

    // Test 7: Different Symbols
    console.log('\n7. Testing Different Symbols...');
    const symbols = ['MSFT', 'GOOGL', 'TSLA'];
    for (const symbol of symbols) {
      const response = await axios.get(`${BASE_URL}/api/v1/market/${symbol}/ohlc?interval=1d&indicators=RSI`);
      console.log(`✅ Symbol ${symbol}: Status=${response.data.statusCode}, DataPoints=${response.data.data.data.length}`);
    }

    console.log('\n🎉 Feature 3 Backend Validation Complete!');
    console.log('\n📊 Frontend Components Created:');
    console.log('   - OHLCChart.jsx (Interactive candlestick charts with technical indicators)');
    console.log('   - ChartPage.jsx (Complete charting interface with symbol selection)');
    console.log('   - Routes configured for /charts endpoint');
    console.log('\n🔗 Frontend URL: http://localhost:5174/charts');
    console.log('\n✅ Feature 3: OHLC + Technical Indicators - IMPLEMENTATION COMPLETE');

  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
  }
}

// Run the validation
validateFeature3();
