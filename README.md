# Voice Mental Health Assistant

A real-time voice-based mental health assistant prototype using the Murf Falcon Text-to-Speech API. This application provides a voice-only conversational experience, simulating a natural conversation between two people.

## Features

- 🎤 Voice input using Web Speech API
- 🗣️ Real-time voice responses via Murf Falcon TTS
- 💬 Natural conversational flow (voice-only, no text display)
- 🌐 Web-based interface
- 🔄 Continuous conversation mode

## Setup

1. Clone or download this repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Get your Murf API key:
   - Sign up at [Murf.ai](https://murf.ai/)
   - Go to API settings and get your API key

4. Create a `.env` file:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and add your API key:
   ```
   MURF_API_KEY=your_actual_api_key
   ```

5. Start the server:
   ```bash
   npm start
   ```

6. Open your browser and go to `http://localhost:3000`

## How to Use

1. Click "Start Listening" to begin the conversation
2. Speak your feelings or concerns naturally
3. The assistant will respond with a supportive voice message
4. The conversation continues automatically - after each response, listening starts again
5. Click "Stop Listening" to pause the conversation

The interface is designed for voice-only interaction, creating a natural conversational experience without text displays.

## Technical Details

- **Backend**: Node.js with Express
- **Frontend**: Vanilla JavaScript with Web Speech API
- **TTS**: Murf Falcon model for low-latency voice generation
- **STT**: Browser's Web Speech API

## Limitations

- Requires a modern browser with Web Speech API support
- Murf API has rate limits and usage quotas
- Simple rule-based responses (can be enhanced with AI)

## Future Enhancements

- Integrate with advanced AI models for better responses
- Add user session management
- Implement WebSocket for true real-time streaming
- Add more voice options and languages