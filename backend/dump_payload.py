import json
from app.prompts.prompt import ADDRESS_TRANSLATE_SYSTEM_PROMPT

payload = {
    "model": "Qwen/Qwen3-8B",
    "messages": [
        {"role": "system", "content": ADDRESS_TRANSLATE_SYSTEM_PROMPT},
        {"role": "user", "content": '{"state": "广东省", "city": "广州市", "district": "天河区", "street": null, "detail": "珠江新城花城大道85号高 德置地广场2座18层1805室"}'}
    ],
    "temperature": 0.0,
    "enable_thinking": False,
    "top_k": 20,
    "top_p": 0.95,
    "frequency_penalty": 0,
    "minP": 0,
    "response_format": {"type": "json_object"},
    "max_tokens": 4096
}

with open("postman_payload.json", "w", encoding="utf-8") as f:
    json.dump(payload, f, ensure_ascii=False, indent=2)
