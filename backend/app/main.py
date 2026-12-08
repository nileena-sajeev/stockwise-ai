from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .schemas import AIQueryRequest, PaperOrderRequest, SaveScreenRequest

app = FastAPI(
    title=settings.app_name,
    description=(
        "Educational & research backend scaffold for StockWise AI. "
        "All market quotes in demo mode are sample figures — no live broker or exchange execution."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok", "demo_mode": settings.demo_mode, "service": settings.app_name}


@app.get("/api/v1/market/overview")
def get_market_overview():
    return {
        "is_demo_data": True,
        "notice": "Sample market figures for educational use only.",
        "indices": [
            {"id": "NIFTY50", "name": "NIFTY 50", "value": 24385.40, "change_percent": 0.76},
            {"id": "SENSEX", "name": "SENSEX", "value": 80248.15, "change_percent": 0.68},
            {"id": "BANKNIFTY", "name": "BANK NIFTY", "value": 52140.80, "change_percent": -0.32},
        ],
    }


@app.post("/api/v1/analyst/query")
def query_ai_analyst(payload: AIQueryRequest):
    """Plug-in endpoint ready for LLM / RAG integration while separating facts, sample data, and assumptions."""
    return {
        "is_demo_data": True,
        "query": payload.query,
        "headline": f"Educational Research Brief: {payload.query}",
        "note": "Connect an LLM provider in backend/app/main.py when deploying server-side intelligence.",
    }


@app.post("/api/v1/paper-trading/order")
def simulate_paper_order(order: PaperOrderRequest):
    return {
        "simulated": True,
        "message": f"Simulated {order.side} order for {order.quantity} shares of {order.symbol} validated.",
    }


@app.post("/api/v1/screener/save")
def save_screener_filter(req: SaveScreenRequest):
    return {"saved": True, "name": req.name, "criteria": req.criteria.model_dump()}
