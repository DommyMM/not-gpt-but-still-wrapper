# AI Chatbot Frontend

Next.js frontend for the AI Talking Chatbot demo, featuring voice interaction, real-time streaming, and chat history management.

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
├── src/
│   ├── app/                  # Next.js app directory
│   ├── components/           # React components
│   │   ├── ChatInterface.tsx    # Main chat component with streaming
│   │   ├── ChatInput.tsx        # Message input with voice support
│   │   ├── ChatSidebar.tsx      # Chat history and management
│   │   ├── MessageBubble.tsx    # Individual message display
│   │   ├── MessageActions.tsx   # Message controls (retry, copy)
│   │   ├── MessageMetrics.tsx   # Token rate and metrics display
│   │   ├── MessagesList.tsx     # Message list container
│   │   ├── ModelSelector.tsx    # AI model selection
│   │   ├── ThinkingSection.tsx  # Loading states
│   │   ├── VersionSwitcher.tsx  # Model version switching
│   │   └── VoiceControls.tsx    # Speech-to-text controls
│   └── lib/                  # Utility functions
├── public/                   # Static assets
└── package.json             # Dependencies
```

## Features

### Chat Interface
- Real-time streaming responses
- Message history management
- Multiple chat sessions
- Token rate monitoring
- Model version switching
- Suggested prompts

### Voice Input (Speech-to-Text)
- Browser-native speech recognition
- Visual feedback during recording
- Auto-stop on silence
- Fallback for unsupported browsers

### Message Management
- Copy message content
- Retry with different models
- View token metrics
- Message version history
- Chat persistence

### Model Selection
- Available models:
  - `llama3.1-8b` - Fast, balanced (2200 tokens/s)
  - `llama-3.3-70b` - More powerful (2100 tokens/s)
  - `qwen-3-32b` - Reasoning model (2100 tokens/s)
  - `llama-4-scout-17b-16e-instruct` - Fastest (2600 tokens/s)

## API Integration

### Chat Endpoint
```typescript
POST /api/chat
{
  messages: Array<{
    role: 'user' | 'assistant',
    content: string
  }>,
  model: string,
  stream: boolean
}
```

### Chat Management
```typescript
// Create new chat
POST /api/chats
{
  messages: Message[],
  model: string
}

// Update chat
PUT /api/chats/:id
{
  messages: Message[],
  model: string
}

// Delete chat
DELETE /api/chats/:id
```

## Configuration

### Environment Variables
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Web Speech API
- React Hooks
- Lucide Icons

## Troubleshooting

**Speech Recognition Issues:**
- Check browser permissions
- Ensure HTTPS in production
- Verify browser support

**Streaming Issues:**
- Check backend connection
- Verify model availability
- Check network stability

**Chat History Issues:**
- Clear browser storage
- Check API connectivity
- Verify chat ID persistence