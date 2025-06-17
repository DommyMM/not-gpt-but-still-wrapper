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
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── .env                   # Environment variables
├── services/
│   ├── cerebras_service.py # Cerebras API integration
│   └── conversation.py     # Basic conversation management
└── models/
    └── schemas.py          # Pydantic models
```

## API Endpoints

### Chat Completion
```python
POST /api/chat
{
    "message": "What is machine learning?",
    "model": "llama3.1-8b"
}

Response:
{
    "message": "Machine learning is...",
    "model": "llama3.1-8b",
    "tokens_used": 157,
    "response_time_ms": 234
}
```

### Translation
```python
POST /api/translate
{
    "text": "Hello, how are you?",
    "target_language": "spanish"
}

Response:
{
    "original_text": "Hello, how are you?",
    "translated_text": "Hola, ¿cómo estás?",
    "source_language": "english",
    "target_language": "spanish"
}
```

### List Models
```python
GET /api/models

Response:
{
    "models": [
        {
            "id": "llama3.1-8b",
            "name": "Llama 3.1 8B",
            "speed_tokens_per_second": 2200,
            "best_for": "Quick responses, general chat"
        },
        {
            "id": "llama-3.3-70b",
            "name": "Llama 3.3 70B",
            "speed_tokens_per_second": 2100,
            "best_for": "Complex questions, detailed analysis"
        }
    ]
}
```

## Configuration

### Environment Variables
```bash
CEREBRAS_API_KEY=your_api_key_here
```

### Available Models
- `llama3.1-8b` - 8B params, 2200 tokens/s
- `llama-3.3-70b` - 70B params, 2100 tokens/s  
- `qwen-3-32b` - 32B params, 2100 tokens/s

## Data Models

```python
class ChatRequest(BaseModel):
    message: str
    model: str = "llama3.1-8b"

class ChatResponse(BaseModel):
    message: str
    model: str
    tokens_used: int
    response_time_ms: float

class TranslationRequest(BaseModel):
    text: str
    target_language: str

class TranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    source_language: str
    target_language: str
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