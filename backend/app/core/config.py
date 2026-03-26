from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """项目运行配置。"""

    app_name: str = 'HomePilot API'
    app_env: str = 'development'
    api_prefix: str = '/api/v1'
    database_url: str = 'sqlite:///./homepilot.db'
    redis_url: str = 'redis://localhost:6379/0'
    cors_origins: list[str] | str = ['http://localhost:5173']
    db_echo: bool = False

    model_config = SettingsConfigDict(
        env_file='.env',
        env_file_encoding='utf-8',
        case_sensitive=False,
    )

    @field_validator('cors_origins', mode='before')
    @classmethod
    def parse_cors_origins(cls, value: list[str] | str) -> list[str]:
        if isinstance(value, list):
            return value
        if not value:
            return []
        return [item.strip() for item in value.split(',') if item.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
