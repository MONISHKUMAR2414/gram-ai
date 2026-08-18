from pydantic_settings import BaseSettings
from functools import lru_cache
from pathlib import Path


class Settings(BaseSettings):
    APP_NAME: str = "GramAI"
    APP_ENV: str = "development"
    DATABASE_URL: str = ""
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    UPLOAD_DIR: Path = Path("uploads")
    MAX_FILE_SIZE_MB: int = 50
    ALLOWED_EXTENSIONS: set[str] = {"pdf"}
    QDRANT_PATH: Path = Path("qdrant_data")
    QDRANT_URL: str = ""
    QDRANT_API_KEY: str = ""
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    OPENAI_BASE_URL: str = "https://openrouter.ai/api/v1"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    RAG_TOP_K: int = 5
    RAG_SYSTEM_PROMPT: str = """You are GramAI, an AI assistant that answers questions about government schemes, agricultural programs, and healthcare information for Indian citizens and farmers.

Rules:
- Answer ONLY based on the provided context. If the context doesn't contain the answer, say "I don't have enough information to answer this question."
- Be concise and direct. Use simple language.
- When citing information, reference the source document using [1], [2], etc.
- If multiple sources support your answer, cite all relevant ones.
- For government schemes, include eligibility criteria and benefits when available.
- For agricultural queries, provide practical, actionable advice."""

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
