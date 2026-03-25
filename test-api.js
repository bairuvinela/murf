const axios = require('axios');
require('dotenv').config();

const MURF_API_KEY = process.env.MURF_API_KEY;
const MURF_API_BASE = 'https://api.murf.ai/v1';

console.log('Testing Murf API...');
console.log('API Key:', MURF_API_KEY ? '✓ Loaded' : '✗ NOT FOUND');
console.log('API Base:', MURF_API_BASE);
console.log('Endpoint:', `${MURF_API_BASE}/speech/generate`);
console.log('---');

const testAPI = async () => {
    try {
        console.log('\nMaking request to Murf API...');
        
        const response = await axios.post(`${MURF_API_BASE}/speech/generate`, {
            text: 'Hello, this is a test. This assistant supports multiple languages including English, Hindi, and Telugu.',
            voiceId: 'en-US-alina',
            rate: 1.0,
            pitch: 1.0,
            emotion: 'neutral'
        }, {
            headers: {
                'api-key': MURF_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        console.log('✓ SUCCESS!');
        console.log('Response:', response.data);
    } catch (error) {
        console.error('\n❌ Error Details:');
        console.error('Status:', error.response?.status);
        console.error('Error Data:', JSON.stringify(error.response?.data, null, 2));
        console.error('Message:', error.message);
    }
};

testAPI();