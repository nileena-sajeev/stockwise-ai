from typing import Literal, Optional
from pydantic import BaseModel, Field


class PaperOrderRequest(BaseModel):
    symbol: str
    side: Literal["BUY", "SELL"]
    quantity: int = Field(gt=0)


class AIQueryRequest(BaseModel):
    query: str = Field(min_length=2)
    context_symbol: Optional[str] = None


class ScreenerCriteriaSchema(BaseModel):
    sector: str = "All"
    market_cap_tier: Literal["All", "Large Cap", "Mid Cap"] = "All"
    max_pe: float = 60.0
    min_revenue_growth: float = 0.0
    min_profit_growth: float = 0.0
    max_debt_to_equity: float = 4.0
    min_dividend_yield: float = 0.0


class SaveScreenRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    criteria: ScreenerCriteriaSchema
