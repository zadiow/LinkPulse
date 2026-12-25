from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL, make_url

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    ASYNC_DATABASE_URL: str | None = Field(
        default=None,
        alias="DATABASE_URL",
    )
    DB_HOST: str | None = None
    DB_PORT: int = 5432
    DB_NAME: str | None = None
    DB_USER: str | None = None
    DB_PASSWORD: str | None = None
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    PUBLIC_BASE_URL: str = "http://localhost:8000"
    SHORT_CODE_LENGTH: int = 7
    MAX_CODE_GENERATION_ATTEMPTS: int = 5
    GEO_TIMEOUT_SECONDS: float = 1.5
    GEO_CACHE_TTL_SECONDS: int = 3600
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.CORS_ORIGINS.split(",")
            if origin.strip()
        ]

    @property
    def DATABASE_URL(self) -> URL:
        if (
            self.DB_HOST
            and self.DB_NAME
            and self.DB_USER
            and self.DB_PASSWORD is not None
        ):
            return URL.create(
                drivername="postgresql+psycopg",
                username=self.DB_USER,
                password=self.DB_PASSWORD,
                host=self.DB_HOST,
                port=self.DB_PORT,
                database=self.DB_NAME,
            )
        if self.ASYNC_DATABASE_URL:
            return make_url(self.ASYNC_DATABASE_URL).set(
                drivername="postgresql+psycopg"
            )
        raise RuntimeError("DATABASE_URL is not configured.")


settings = Settings()
