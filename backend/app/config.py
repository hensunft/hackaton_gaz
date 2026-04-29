from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://ai_user:ai_password@postgres:5432/ai_bank"
    ollama_base_url: str = "http://host.docker.internal:11434"
    ollama_model: str = "llama3"
    ollama_timeout_seconds: int = 90


settings = Settings()
