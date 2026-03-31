from functools import lru_cache
from urllib.parse import quote_plus

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_name: str = "Baw Baw API"
    api_prefix: str = "/api/v1"
    secret_key: str = Field(default="change-this-in-production", min_length=16)
    access_token_expire_minutes: int = 60 * 24
    algorithm: str = "HS256"

    mysql_user: str = "root"
    mysql_password: str = "password"
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306
    mysql_db: str = "bawbaw"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    upload_dir: str = "app/uploads"
    base_url: str = "http://localhost:8000"

    @property
    def database_url(self) -> str:
        if self.mysql_host == "sqlite":
            return "sqlite:///./bawbaw.db"
        user = quote_plus(self.mysql_user)
        password = quote_plus(self.mysql_password)
        return (
            f"mysql+pymysql://{user}:{password}@"
            f"{self.mysql_host}:{self.mysql_port}/{self.mysql_db}?charset=utf8mb4"
        )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
