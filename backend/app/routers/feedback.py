import json
import os
from datetime import datetime, date
from typing import Dict, Any
from fastapi import APIRouter, Request, HTTPException

from ..config import get_settings

router = APIRouter()

# In-memory store for rate limiting: ip -> {date: count}
rate_limit_store: Dict[str, Dict[str, int]] = {}

@router.post("/feedback")
async def submit_feedback(request: Request):
    """Submit user feedback for incorrect translations."""
    settings = get_settings()
    
    # 1. Rate Limiting Check
    client_ip = request.client.host if request.client else "unknown"
    today = date.today().isoformat()
    
    # Initialize store for this IP
    if client_ip not in rate_limit_store:
        rate_limit_store[client_ip] = {}
        
    # Reset count if it's a new day
    if today not in rate_limit_store[client_ip]:
        rate_limit_store[client_ip] = {today: 0}
        
    current_count = rate_limit_store[client_ip].get(today, 0)
    
    if current_count >= settings.feedback_max_per_ip_per_day:
        raise HTTPException(
            status_code=429, 
            detail=f"Feedback limit ({settings.feedback_max_per_ip_per_day}/day) reached for today."
        )
        
    # 2. Extract Data
    try:
        data = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")
        
    original_address = data.get("original_address")
    parsed_result = data.get("parsed_result", {})
    user_suggestion = data.get("user_suggestion", "")
    
    if not original_address:
         raise HTTPException(status_code=400, detail="original_address is required")
         
    # 3. Create feedback entry
    feedback_entry = {
        "timestamp": datetime.now().isoformat(),
        "client_ip": client_ip,
        "original_address": original_address,
        "parsed_result": parsed_result,
        "user_suggestion": user_suggestion
    }
    
    # 4. Write to JSONL
    os.makedirs(os.path.dirname(settings.feedback_file), exist_ok=True)
    try:
        with open(settings.feedback_file, 'a', encoding='utf-8') as f:
            f.write(json.dumps(feedback_entry, ensure_ascii=False) + "\n")
    except Exception as e:
        print(f"ERROR saving feedback: {e}")
        raise HTTPException(status_code=500, detail="Failed to save feedback.")
        
    # 5. Increment rate limit counter
    rate_limit_store[client_ip][today] += 1
    
    return {"status": "success", "message": "Thank you for your feedback!"}
