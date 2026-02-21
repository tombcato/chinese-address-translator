from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # OpenAI compatible API
    openai_api_key: str = ""
    openai_api_base: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4o-mini"
    
    # AMap (Gaode) API
    amap_api_key: str = ""
    
    # Cache
    cache_enabled: bool = False
    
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
