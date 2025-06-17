import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
from cerebras.cloud.sdk import Cerebras
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="AI Chat Backend")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Cerebras client
client = Cerebras(
    api_key=os.getenv("CEREBRAS_API_KEY")
)

# Pydantic models
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    model: str = "llama-4-scout-17b-16e-instruct"
    stream: bool = True

class ModelInfo(BaseModel):
    id: str
    name: str
    speed_tokens_per_second: int
    best_for: str

# Available models
AVAILABLE_MODELS = {
    "llama-4-scout-17b-16e-instruct": {
        "name": "Llama 4 Scout",
        "speed_tokens_per_second": 2600,
        "best_for": "High-speed, high-quality responses"
    },
    "llama3.1-8b": {
        "name": "Llama 3.1 8B",
        "speed_tokens_per_second": 2200,
        "best_for": "Quick responses, general chat"
    },
    "llama-3.3-70b": {
        "name": "Llama 3.3 70B",
        "speed_tokens_per_second": 2100,
        "best_for": "Complex questions, detailed analysis"
    },
    "qwen-3-32b": {
        "name": "Qwen 3 32B",
        "speed_tokens_per_second": 2100,
        "best_for": "Hybrid reasoning tasks"
    }
}

@app.get("/api/models")
async def list_models():
    """List all available models and their capabilities."""
    return {
        "models": [
            ModelInfo(
                id=model_id,
                name=info["name"],
                speed_tokens_per_second=info["speed_tokens_per_second"],
                best_for=info["best_for"]
            )
            for model_id, info in AVAILABLE_MODELS.items()
        ]
    }

@app.post("/api/chat")
async def chat_completion(request: ChatRequest):
    """Handle chat completion requests with streaming support."""
    try:
        if request.stream:
            # Return streaming response
            return StreamingResponse(
                stream_chat_completion(request),
                media_type="text/event-stream"
            )
        else:
            # Return regular response
            completion = client.chat.completions.create(
                messages=[{"role": msg.role, "content": msg.content} for msg in request.messages],
                model=request.model,
                stream=False
            )
            return completion
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def stream_chat_completion(request: ChatRequest):
    """Stream chat completion responses."""
    try:
        stream = client.chat.completions.create(
            messages=[{"role": msg.role, "content": msg.content} for msg in request.messages],
            model=request.model,
            stream=True
        )
        
        for chunk in stream:
            if chunk.choices[0].delta.content:
                # Proper SSE format
                content = chunk.choices[0].delta.content.replace('\n', '\\n')
                yield f"data: {content}\n\n"
        
        # Send end signal
        yield "data: [DONE]\n\n"
    except Exception as e:
        yield f"data: Error: {str(e)}\n\n"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 