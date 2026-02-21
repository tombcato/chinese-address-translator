import json
import re
import time
import uuid
from openai import AsyncOpenAI
from ..config import get_settings
from ..prompts.prompt import ADDRESS_TRANSLATE_PROMPT

import jionlp as jio

settings = get_settings()

client = AsyncOpenAI(
    api_key=settings.openai_api_key,
    base_url=settings.openai_api_base,
    timeout=30.0
)

async def translate_address(address: str, use_abbreviation: bool = False) -> dict:
    # Translate Chinese address to English using LLM.
    # Returns structured address dict.
    
    
    start_time = time.time()
    response = await client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": ADDRESS_TRANSLATE_PROMPT},
            {"role": "user", "content": address}
        ],
        temperature=0.0,
        top_p=0.5,  # Lower top_p for more deterministic output
        frequency_penalty=0,
        max_tokens=4096,
        extra_body={
            "top_k": 20,
            "enable_thinking": False,
            "thinking_budget": 500,
            "thinking": {
                "type": "disabled",        # 关闭思考
                "clear_thinking": True     # 可选：清掉历史轮次的 reasoning_content（默认就是 true）
            }
        },
        response_format={"type": "json_object"},
        extra_headers={
            # "Postman-Token": str(uuid.uuid4()),
            "Cache-Control": "no-cache",
            # "Origin": "https://cloud.siliconflow.cn",
            # "User-Agent": "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36"
        }
    )
    duration = time.time() - start_time
    
    print(f"DEBUG - LLM Request took {duration:.2f}s")
    # print(f"DEBUG - Full LLM Data: {response}")
    if len(response.choices) > 0:
         print(f"DEBUG - finish_reason: {response.choices[0].finish_reason}")
    else:
         raise ValueError("No valid response choices from LLM")
    
    message = response.choices[0].message
    content = message.content or ""
    content = content.strip()
    print(f"DEBUG - LLM Raw Content:\n{content}")

    # Robust JSON extraction
    try:
        # First try direct parse
        result = json.loads(content)
    except json.JSONDecodeError:
        # Try to find JSON object with regex
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            try:
                result = json.loads(match.group(0))
            except json.JSONDecodeError:
                raise ValueError(f"Failed to parse extracted JSON: {match.group(0)[:200]}")
        else:
            raise ValueError(f"No JSON object found in response: {content[:200]}")

    try:
        # Ensure all required fields exist
        return {
            "fullAddress": result.get("fullAddress", ""),
            "addressLine1": result.get("addressLine1", ""),
            "addressLine2": result.get("addressLine2", ""),
            "district": result.get("district", ""),
            "city": result.get("city", ""),
            "state": result.get("state", ""),
            "postalCode": result.get("postalCode", ""),
            "country": result.get("country", "China"),
        }
    except json.JSONDecodeError:
        raise ValueError(f"Failed to parse LLM response: {content[:200]}")


# async def split_address(address: str) -> dict:
#     # Split Chinese address into components using LLM.
#     # Returns structured address split dict.
#     prompt = get_split_prompt(address)
    
#     start_time = time.time()
#     response = await client.chat.completions.create(
#         model=settings.openai_model,
#         messages=[
#             {"role": "user", "content": prompt}
#         ],
#         temperature=0.0,
#         max_tokens=1024
#     )
#     duration = time.time() - start_time
    
#     print(f"DEBUG - LLM Split Request took {duration:.2f}s")
    
#     if len(response.choices) > 0:
#         message = response.choices[0].message
#         content = message.content or ""
#         content = content.strip()
#         print(f"DEBUG - LLM Split Raw Content:\n{content}")

#         # Robust JSON extraction
#         try:
#             # First try direct parse
#             result = json.loads(content)
#             return result
#         except json.JSONDecodeError:
#             # Try to find JSON object with regex
#             match = re.search(r'\{.*\}', content, re.DOTALL)
#             if match:
#                 try:
#                     return json.loads(match.group(0))
#                 except json.JSONDecodeError:
#                     raise ValueError(f"Failed to parse extracted JSON: {match.group(0)[:200]}")
#             else:
#                 raise ValueError(f"No JSON object found in response: {content[:200]}")
    
#     raise ValueError("No valid response from LLM")
