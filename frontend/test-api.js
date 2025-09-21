// Simple test to verify the API response structure
import axios from 'axios';

const baseURL = 'http://localhost:3000/api/v1';

async function testAPI() {
    try {
        console.log('Testing API endpoint...');
        
        // Test the raw API response
        const rawResponse = await axios.get(`${baseURL}/market/top-movers?limit=3`);
        console.log('\n=== RAW API RESPONSE ===');
        console.log('statusCode:', rawResponse.data.statusCode);
        console.log('success:', rawResponse.data.success);
        console.log('message keys:', Object.keys(rawResponse.data.message || {}));
        console.log('data field:', rawResponse.data.data);
        
        // Test what our updated API wrapper would return
        const apiResponse = rawResponse.data;
        let processedResponse;
        
        if (apiResponse.statusCode === 200 && apiResponse.message) {
            processedResponse = {
                statusCode: apiResponse.statusCode,
                success: apiResponse.success,
                data: apiResponse.message, // Put the actual market data in 'data' field
                message: apiResponse.data // Put the success message in 'message' field
            };
        } else {
            processedResponse = apiResponse;
        }
        
        console.log('\n=== PROCESSED RESPONSE (what frontend gets) ===');
        console.log('statusCode:', processedResponse.statusCode);
        console.log('success:', processedResponse.success);
        console.log('data keys:', Object.keys(processedResponse.data || {}));
        console.log('gainers count:', processedResponse.data?.gainers?.length);
        console.log('losers count:', processedResponse.data?.losers?.length);
        console.log('message:', processedResponse.message);
        
        if (processedResponse.data?.gainers?.length > 0) {
            console.log('\n=== SAMPLE GAINER STOCK ===');
            const sampleStock = processedResponse.data.gainers[0];
            console.log('Symbol:', sampleStock.symbol);
            console.log('Name:', sampleStock.name);
            console.log('Price:', sampleStock.last);
            console.log('Percent:', sampleStock.percent);
            console.log('Reconciled:', sampleStock.reconciled);
            console.log('Consensus:', sampleStock.consensus);
            console.log('Sources:', sampleStock.sources?.map(s => s.source).join(', '));
        }
        
    } catch (error) {
        console.error('Error testing API:', error.message);
    }
}

testAPI();
