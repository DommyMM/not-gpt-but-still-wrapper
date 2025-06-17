import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict
from cerebras.cloud.sdk import Cerebras
from dotenv import load_dotenv
from datetime import datetime, timedelta
from collections import defaultdict

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="AI Chat Backend")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Cerebras client
client = Cerebras(
    api_key=os.getenv("CEREBRAS_API_KEY")
)

# Model configurations
MODEL_CONFIGS = {
    "llama3.1-8b": {
        "max_context": 8192,
        "requests_per_minute": 30,
        "tokens_per_minute": 60000
    },
    "llama-3.3-70b": {
        "max_context": 8192,
        "requests_per_minute": 30,
        "tokens_per_minute": 60000
    },
    "llama-4-scout-17b-16e-instruct": {
        "max_context": 8192,
        "requests_per_minute": 30,
        "tokens_per_minute": 60000
    },
    "qwen-3-32b": {
        "max_context": 16382,
        "requests_per_minute": 30,
        "tokens_per_minute": 60000
    }
}

# Simple rate limiting
request_counts = defaultdict(lambda: {"count": 0, "last_reset": datetime.now()})

def check_rate_limit(model: str) -> bool:
    """Check if we're within rate limits for the model."""
    now = datetime.now()
    model_config = MODEL_CONFIGS.get(model)
    if not model_config:
        return True  # Unknown model, let Cerebras handle it
    
    # Reset counter if a minute has passed
    if (now - request_counts[model]["last_reset"]) > timedelta(minutes=1):
        request_counts[model] = {"count": 0, "last_reset": now}
    
    # Check if we're over the limit
    if request_counts[model]["count"] >= model_config["requests_per_minute"]:
        return False
    
    request_counts[model]["count"] += 1
    return True

class ChatRequest(BaseModel):
    messages: List[Dict[str, str]]
    model: str
    stream: bool = True

@app.post("/api/chat")
async def chat_completion(request: ChatRequest):
    """Handle chat completion requests with streaming support."""
    try:
        # Check rate limit
        if not check_rate_limit(request.model):
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded. Please try again in a minute."
            )
        
        # Check context length
        total_tokens = sum(len(msg["content"].split()) for msg in request.messages)
        model_config = MODEL_CONFIGS.get(request.model)
        if model_config and total_tokens > model_config["max_context"]:
            raise HTTPException(
                status_code=400,
                detail=f"Message too long. Maximum context length for {request.model} is {model_config['max_context']} tokens."
            )

        if request.stream:
            return StreamingResponse(
                stream_chat_completion(request),
                media_type="text/event-stream"
            )
        else:
            response = client.chat.completions.create(
                messages=request.messages,
                model=request.model
            )
            
            # Calculate tokens per second
            completion_time = response.time_info.completion_time
            completion_tokens = response.usage.completion_tokens
            tokens_per_second = completion_tokens / completion_time if completion_time > 0 else 0
            
            # Add our calculated rate to the response
            response_dict = response.model_dump()
            response_dict["calculated_rate"] = {
                "tokens_per_second": round(tokens_per_second, 2),
                "completion_time": completion_time,
                "completion_tokens": completion_tokens
            }
            
            return response_dict
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

async def stream_chat_completion(request: ChatRequest):
    """Stream chat completion responses."""
    try:
        stream = client.chat.completions.create(
            messages=request.messages,
            model=request.model,
            stream=True
        )
        
        start_time = datetime.now()
        total_tokens = 0
        
        for chunk in stream:
            if chunk.choices[0].delta.content:
                content = chunk.choices[0].delta.content.replace('\n', '\\n')
                # Rough token count for streaming (words + 1 for safety)
                total_tokens += len(content.split()) + 1
                yield f"data: {content}\n\n"
        
        # Calculate final rate for streaming
        end_time = datetime.now()
        duration = (end_time - start_time).total_seconds()
        tokens_per_second = total_tokens / duration if duration > 0 else 0
        
        # Send rate information at the end
        yield f"data: [RATE] {round(tokens_per_second, 2)} {total_tokens} {round(duration, 2)}\n\n"
        yield "data: [DONE]\n\n"
    except Exception as e:
        yield f"data: Error: {str(e)}\n\n"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000) 