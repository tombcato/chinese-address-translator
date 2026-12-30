from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # 主模型：OpenAI 兼容 API（默认使用 B站 Index-Translate 免费接口）
    openai_api_key: str = ""
    openai_api_base: str = "https://index-translate.bilibili.com/v1"
    openai_model: str = "Index-Translate-35B-A3B"

    # 备用模型：主模型限流/失败时自动降级，留空则不启用
    fallback_api_key: str = ""
    fallback_api_base: str = ""
    fallback_model: str = ""

    # LLM 请求参数
    llm_timeout: float = 90.0
    llm_max_retries: int = 3
    
    # AMap (Gaode) API
    amap_api_key: str = ""
    
    # Cache
    cache_enabled: bool = True
    
    # Feedback
    feedback_max_per_ip_per_day: int = 10
    feedback_file: str = "data/feedback.jsonl"
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    settings = Settings()
    print(f"DEBUG: Loading settings from {Settings.Config.env_file}")
    print(f"DEBUG: OpenAI API Key: {settings.openai_api_key[:5]}...{settings.openai_api_key[-5:] if len(settings.openai_api_key) > 10 else ''}")
    return settings
