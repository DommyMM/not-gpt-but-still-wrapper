# AI Chatbot Frontend

Next.js frontend for the AI Talking Chatbot demo, featuring voice interaction and real-time translation.

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Backend server running on `http://localhost:8000`

### Installation

```bash
# Install dependencies
npm install

# Create environment file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Run development server
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Project Structure

```
frontend/
├── app/
│   ├── page.tsx              # Main chat interface
│   ├── layout.tsx            # Root layout with providers
│   ├── globals.css           # Global styles
│   └── api/                  # API route handlers
├── components/
│   ├── ChatInterface.tsx     # Main chat component
│   ├── MessageBubble.tsx     # Individual message display
│   ├── VoiceControls.tsx     # STT/TTS controls
│   ├── TranslateButton.tsx   # Translation feature
│   ├── ModelSelector.tsx     # AI model dropdown
│   └── SpeedIndicator.tsx    # Token speed display
├── lib/
│   ├── api.ts               # API client functions
│   ├── speech.ts            # Web Speech API wrapper
│   └── types.ts             # TypeScript interfaces
├── hooks/
│   ├── useSpeechRecognition.ts  # STT hook
│   ├── useTextToSpeech.ts       # TTS hook
│   └── useChat.ts               # Chat state management
└── public/
    └── (assets)
```

## Features

### Chat Interface
- Message bubbles with timestamps
- Loading indicators
- User/AI message differentiation

### Voice Input (Speech-to-Text)
```typescript
const recognition = new webkitSpeechRecognition();
recognition.continuous = false;
recognition.interimResults = true;
```
- Microphone button activation
- Visual feedback during recording
- Auto-stop on silence

### Voice Output (Text-to-Speech)
```typescript
const utterance = new SpeechSynthesisUtterance(text);
speechSynthesis.speak(utterance);
```
- Play button on AI messages
- Adjustable speech rate
- Multiple voice options

### Translation
- Translate button on messages
- Support for 10+ languages
- Context-aware translation via AI

### Model Selection
- Available models:
  - `llama3.1-8b` - Fast, balanced
  - `llama-3.3-70b` - More powerful
  - `qwen-3-32b` - Reasoning model
  - `llama-4-scout-17b-16e-instruct` - Fastest (2600 tokens/s)

## API Integration

### Endpoints
```typescript
// Chat completion
POST /api/chat
{
  message: string,
  model: string,
  conversation_id?: string
}

// Translation
POST /api/translate
{
  text: string,
  target_language: string,
  source_language?: string
}

// Get available models
GET /api/models
```

## Configuration

### Environment Variables
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_MAX_TOKENS=500
NEXT_PUBLIC_DEFAULT_MODEL=llama3.1-8b
```

### Supported Languages
English, Spanish, French, German, Italian, Japanese, Korean, Chinese, Portuguese, Dutch, Russian, Arabic, Hindi

## Troubleshooting

**Microphone not working:**
- Check browser permissions
- Ensure HTTPS in production

**No AI responses:**
- Verify backend is running
- Check API URL in .env.local

**Speech synthesis not working:**
- Check browser compatibility
- Ensure volume is not muted

## Tech Stack

Next.js 14, TypeScript, Tailwind CSS, Web Speech API