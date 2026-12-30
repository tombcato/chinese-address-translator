import asyncio
import json
import random
import re
import time
from dataclasses import dataclass
from typing import Any

import openai
from openai import AsyncOpenAI

from ..config import get_settings
from ..prompts.prompt import ADDRESS_TRANSLATE_PROMPT

settings = get_settings()


@dataclass
class _Provider:
    name: str
    client: AsyncOpenAI
    model: str
    kind: str  # "index" | "zhipu" | "openai"


def _detect_kind(base_url: str) -> str:
    host = base_url.lower()
    if "index-translate.bilibili.com" in host:
        return "index"
    if "bigmodel.cn" in host:
        return "zhipu"
    return "openai"


def _build_provider(name: str, api_key: str, api_base: str, model: str) -> _Provider | None:
    if not api_key or not api_base or not model:
        return None
    client = AsyncOpenAI(
        api_key=api_key,
        base_url=api_base,
        timeout=settings.llm_timeout,
        max_retries=0,  # 重试由 _complete 统一控制
    )
    return _Provider(name=name, client=client, model=model, kind=_detect_kind(api_base))


PROVIDERS: list[_Provider] = [
    p
    for p in (
        _build_provider("primary", settings.openai_api_key, settings.openai_api_base, settings.openai_model),
        _build_provider("fallback", settings.fallback_api_key, settings.fallback_api_base, settings.fallback_model),
    )
    if p is not None
]

if not PROVIDERS:
    raise RuntimeError("未配置任何 LLM，请检查 .env 中的 OPENAI_* / FALLBACK_* 配置")


def _request_kwargs(provider: _Provider, messages: list[dict[str, str]]) -> dict[str, Any]:
    """不同供应商的请求参数差异集中在这里处理。"""
    kwargs: dict[str, Any] = {
        "model": provider.model,
        "messages": messages,
        "temperature": 0.0,
        "max_tokens": 4096,
        "response_format": {"type": "json_object"},
    }
    if provider.kind == "index":
        # Index-Translate：关闭思考，且必须带其客户端 User-Agent（WAF 校验）
        kwargs["extra_body"] = {"chat_template_kwargs": {"enable_thinking": False}}
        kwargs["extra_headers"] = {
            "User-Agent": "Index-Translate-Client/1.0",
            "Cache-Control": "no-cache",
        }
    else:
        kwargs["top_p"] = 0.5  # Lower top_p for more deterministic output
        kwargs["frequency_penalty"] = 0
        kwargs["extra_body"] = {
            "top_k": 20,
            "enable_thinking": False,
            "thinking_budget": 500,
            "thinking": {
                "type": "disabled",        # 关闭思考
                "clear_thinking": True     # 可选：清掉历史轮次的 reasoning_content（默认就是 true）
            },
        }
        kwargs["extra_headers"] = {"Cache-Control": "no-cache"}
    return kwargs


def _strip_think(content: str) -> str:
    content = content.strip()
    if "</think>" in content:
        content = content.split("</think>", 1)[1].strip()
    return content.removeprefix("<think>").strip()


def _is_insufficient_balance(err: Exception) -> bool:
    # 智谱余额不足也返回 HTTP 429，但重试无意义，直接降级到下一个供应商
    body = getattr(err, "body", None)
    if not isinstance(body, dict):
        return False
    code = body.get("code")
    if isinstance(body.get("error"), dict):
        code = body["error"].get("code", code)
    return str(code) == "1113"


def _retry_delay(err: Exception, attempt: int) -> float:
    response = getattr(err, "response", None)
    if response is not None:
        retry_after = response.headers.get("Retry-After")
        if retry_after:
            try:
                return min(float(retry_after), 10.0)
            except ValueError:
                pass
    return min(2 ** attempt + random.uniform(0, 0.5), 8.0)


async def _complete(provider: _Provider, messages: list[dict[str, str]]) -> str:
    """调用单个供应商，对 429 / 5xx / 网络异常做指数退避重试。"""
    attempts = max(1, settings.llm_max_retries)
    last_err: Exception | None = None
    for attempt in range(attempts):
        try:
            response = await provider.client.chat.completions.create(**(_request_kwargs(provider, messages)))
            if not response.choices:
                raise ValueError("No valid response choices from LLM")
            print(f"DEBUG - [{provider.name}] finish_reason: {response.choices[0].finish_reason}")
            return response.choices[0].message.content or ""
        except openai.APIStatusError as e:
            last_err = e
            retryable = (e.status_code == 429 or e.status_code >= 500) and not _is_insufficient_balance(e)
        except openai.APIConnectionError as e:  # 含 APITimeoutError
            last_err = e
            retryable = True

        if not retryable or attempt == attempts - 1:
            raise last_err
        delay = _retry_delay(last_err, attempt)
        print(f"WARN - [{provider.name}] 请求失败({last_err})，{delay:.1f}s 后重试 ({attempt + 1}/{attempts})")
        await asyncio.sleep(delay)
    raise last_err


def _parse_result(content: str) -> dict:
    # Robust JSON extraction
    try:
        result = json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r'\{.*\}', content, re.DOTALL)
        if match:
            try:
                result = json.loads(match.group(0))
            except json.JSONDecodeError:
                raise ValueError(f"Failed to parse extracted JSON: {match.group(0)[:200]}")
        else:
            raise ValueError(f"No JSON object found in response: {content[:200]}")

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


async def translate_address(address: str, use_abbreviation: bool = False) -> dict:
    # Translate Chinese address to English using LLM.
    # 依次尝试主模型 / 备用模型，返回结构化地址 dict。
    messages = [
        {"role": "system", "content": ADDRESS_TRANSLATE_PROMPT},
        {"role": "user", "content": address},
    ]

    errors: list[str] = []
    for provider in PROVIDERS:
        start_time = time.time()
        try:
            content = await _complete(provider, messages)
        except Exception as e:
            errors.append(f"{provider.name}({provider.model}): {e}")
            print(f"WARN - LLM [{provider.name}] 调用失败，降级到下一个供应商: {e}")
            continue

        print(f"DEBUG - LLM [{provider.name}] request took {time.time() - start_time:.2f}s")
        content = _strip_think(content)
        print(f"DEBUG - LLM Raw Content:\n{content}")

        try:
            return _parse_result(content)
        except ValueError as e:
            errors.append(f"{provider.name}({provider.model}): {e}")
            print(f"WARN - LLM [{provider.name}] 输出解析失败，降级到下一个供应商: {e}")

    raise ValueError("所有 LLM 供应商均不可用: " + " | ".join(errors))
