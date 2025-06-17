# AI Chatbot Backend

FastAPI backend server for the AI Talking Chatbot demo, powered by Cerebras AI API.

## Getting Started

### Prerequisites
- Python 3.8+
- Cerebras API key (get one at [cerebras.ai](https://cloud.cerebras.ai))

### Installation

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo "CEREBRAS_API_KEY=your_api_key_here" > .env

# Run the server
python main.py
```

Server will be available at `http://localhost:8000`

## Project Structure

```
backend/
├── main.py                 # FastAPI application with all endpoints and logic
├── requirements.txt        # Python dependencies
└── .env                   # Environment variables
```

## API Endpoints

### Chat Completion
```python
POST /api/chat
{
    "messages": [
        {"role": "user", "content": "What is machine learning?"}
    ],
    "model": "llama3.1-8b",
    "stream": true
}

Response (streaming):
data: Machine learning is...
data: [RATE] 2200 157 0.071
data: [DONE]
```

### Features
- Streaming responses with real-time token rate calculation
- Rate limiting per model
- Context length validation
- Error handling and proper HTTP status codes
- CORS configuration for frontend integration

## Configuration

### Environment Variables
```bash
CEREBRAS_API_KEY=your_api_key_here
```

### Available Models
- `llama3.1-8b` - 8B params, 2200 tokens/s
- `llama-3.3-70b` - 70B params, 2100 tokens/s  
- `qwen-3-32b` - 32B params, 2100 tokens/s
- `llama-4-scout-17b-16e-instruct` - 17B params, 2600 tokens/s

## Data Models

```python
class ChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    model: str
    stream: bool = True
```

## CORS Configuration

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Tech Stack

FastAPI, Python 3.8+, Cerebras AI API