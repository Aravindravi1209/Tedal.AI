from __future__ import annotations

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Tedal.ai API"
    app_version: str = "0.1.0"
    mongodb_uri: str = Field(default="")
    mongodb_db_name: str = Field(default="tedal_ai")
    openai_api_key: str = Field(default="")
    openai_model: str = Field(default="gpt-4o-mini")
    ollama_base_url: str = Field(default="https://ollama.com/api")
    ollama_api_key: str = Field(default="")
    ollama_model: str = Field(default="gpt-oss:120b")
    ai_provider: str = Field(default="fallback")
    cors_origins: str = Field(default="http://localhost:5173,http://localhost:3000")
    backend_port: int = Field(default=8000)
    frontend_port: int = Field(default=5173)
    chat_rate_limit_per_minute: int = Field(default=12)

    def parsed_cors_origins(self) -> List[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
