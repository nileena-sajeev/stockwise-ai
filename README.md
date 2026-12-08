# StockWise AI

> **"Understand the market. Learn with confidence."**

StockWise AI is an interactive AI-powered stock market learning, research, and intelligence platform focused on the Indian stock market (NSE/BSE).

## Product & Educational Boundaries

- **Educational & Research Only**: Does **not** connect to broker accounts, execute real trades, or stream live exchange quotes.
- **Clearly Labeled Demo Data**: All indices, stock prices, financials, news stories, and AI insights use sample/demo data for learning.
- **Persistent Local State**: Learning progress, quiz scores, streak, watchlist, saved screens, and paper-trading portfolio (`₹1,00,000` starting virtual cash) persist in `localStorage`.

## Project Structure

- `frontend/` — React + TypeScript + Vite + Tailwind CSS + Lucide React + Recharts
- `backend/` — FastAPI + SQLAlchemy + PostgreSQL-ready API scaffold (`backend/app/main.py`, `models.py`, `database.py`)

## Running the Frontend

```bash
cd frontend
npm install
npm run dev
```

## Running the Backend Scaffold (Optional)

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
