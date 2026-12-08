from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "StockWise AI API"
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/stockwise_ai"
    demo_mode: bool = True
    cors_origins: list[str] = ["http://localhost:5173"]

    class Config:
        env_file = ".env"


settings = Settings()
