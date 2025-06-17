# AI Talking Chatbot Demo

A modern, interactive AI chatbot featuring speech recognition, text-to-speech, and real-time translation capabilities. Built with Next.js, FastAPI, and the Cerebras AI API.

## Purpose

Demo featuring:
- Voice conversations with AI
- Multi-language translation
- Multiple AI model comparison
- Real-time speed demonstration (2000+ tokens/second)

## Architecture

```
Frontend (Next.js + Tailwind)  ←→  Backend (FastAPI + Cerebras)
        ↓                                    ↓
   Web Speech API                      Cerebras AI API
```

## Quick Start

1. Clone the repository
2. Set up environment variables (see individual READMEs)
3. Install dependencies:
   ```bash
   # Frontend
   cd frontend && npm install
   
   # Backend
   cd backend && pip install -r requirements.txt
   ```
4. Run both servers:
   ```bash
   # Terminal 1 - Backend
   cd backend && python main.py
   
   # Terminal 2 - Frontend
   cd frontend && npm run dev
   ```

## Project Structure

```
.
├── frontend/          # Next.js application
├── backend/           # FastAPI server
└── README.md         # This file
```

## Environment Variables

Create `.env` files in both frontend and backend directories:

**Backend (.env)**:
```
CEREBRAS_API_KEY=your_api_key_here
```

**Frontend (.env.local)**:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Features

- Chat with AI using text or voice
- Speech-to-text input
- Text-to-speech output  
- Translate messages to multiple languages
- Compare different AI models
- See real-time token generation speed

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, Web Speech API
- **Backend**: Python, FastAPI, Cerebras SDK
- **AI Models**: Llama 3.1, Llama 3.3, Qwen 3, and more