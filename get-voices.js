const axios = require('axios');
require('dotenv').config();

const MURF_API_KEY = process.env.MURF_API_KEY;
const MURF_API_BASE = 'https://api.murf.ai/v1';

async function getVoices() {
    try {
        console.log('Fetching available voices from Murf API...\n');
        
        const response = await axios.get(`${MURF_API_BASE}/speech/voices`, {
            headers: {
                'api-key': MURF_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        console.log('Raw Response:', JSON.stringify(response.data, null, 2).slice(0, 2000));
        
    } catch (error) {
        console.error('Error fetching voices:', error.response?.data || error.message);
    }
}

getVoices();