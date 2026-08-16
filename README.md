# AlphaMind AI

**AI-Powered Stock Intelligence Platform**

AlphaMind AI is a production-oriented SaaS application that combines machine learning, technical analysis, news sentiment, portfolio analytics, and an explainable AI layer — designed as a final-year B.Tech / placement-ready software engineering project.

> The goal is not merely predicting prices. AlphaMind explains **why** a trend call is made.

---

## Features

| Module | Capabilities |
|--------|--------------|
| Authentication | Register, Login, JWT, Forgot/Reset Password, Protected Routes |
| Dashboard | Portfolio value, P&L, AI market mood, watchlist, gainers/losers, heatmap, insights |
| Stock Search | Quote, fundamentals, candlestick history, interactive timeframes |
| AI Trend Prediction | Bullish / Bearish / Sideways + confidence, probabilities, feature importance |
| Technical Analysis | RSI, MACD, EMA, SMA, VWAP, ATR, Bollinger, ADX, Stoch RSI, Support/Resistance |
| AI Explanation | LLM-backed (OpenAI-compatible) with rule-based fallback |
| News Sentiment | FinBERT + lexicon fallback, headlines, timeline, AI summary |
| Portfolio | Holdings, P&L, allocation, risk & diversification scores |
| AI Portfolio Advisor | Diversification, risk reduction, rebalancing suggestions |
| Backtesting | RSI, MACD, EMA/SMA crossover, Buy & Hold — Sharpe, drawdown, trades |
| Watchlist | Add/remove, favorites, AI alert status |
| AI Chat | Contextual assistant with lightweight RAG over quotes/indicators/sentiment |
| Model Lab | Compare Random Forest, XGBoost, LightGBM, LSTM (RMSE/MAE/Accuracy/F1) |

---

## Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, TailwindCSS, Framer Motion, React Query, Recharts
- **Backend:** FastAPI, SQLAlchemy (async), Pydantic, JWT
- **AI/ML:** Scikit-learn, XGBoost, LightGBM, TensorFlow (LSTM), Transformers/FinBERT
- **Data:** PostgreSQL, Redis (optional), Yahoo Finance (`yfinance`)
- **Deploy:** Docker, Docker Compose

---

## Project Structure

```
STOCK PILOT/
├── frontend/          # Next.js 15 SaaS UI
├── backend/           # FastAPI application
├── ml/                # Training pipelines, sample data, model artifacts
├── database/          # Seeds & migration helpers
├── docker/            # Extra Docker assets (optional)
├── docs/              # Architecture, ER, API docs
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Quick Start (Docker)

```bash
# 1. Clone / open the project
cd "STOCK PILOT"

# 2. Copy environment
cp .env.example .env   # or use the included .env for local demo

# 3. Start the full stack
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| PostgreSQL | localhost:5432 |

Seed demo data (after backend is up):

```bash
docker compose exec backend python /app/../database/seeds/seed.py
# Or from host with PYTHONPATH set:
cd backend && python -m pip install -r requirements.txt
cd .. && python database/seeds/seed.py
```

**Demo login:** `demo@alphamind.ai` / `Demo@1234`

---

## Local Development (without Docker)

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL 16

### Backend

```bash
# Start Postgres (or use Docker only for DB)
docker compose up db redis -d

cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
# Optional heavy deps: tensorflow / transformers can be skipped for a lighter install
# if you accept MLP + lexicon fallbacks

copy ..\.env .env   # Windows
# export DATABASE_URL=postgresql+asyncpg://alphamind:alphamind_secure_pass@localhost:5432/alphamind

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Seed

```bash
python database/seeds/seed.py
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

### ML Sample Data & Training

```bash
python ml/data/generate_sample_data.py
python ml/training/train_models.py
```

---

## Environment Variables

See [`.env.example`](./.env.example) for the full list.

| Variable | Purpose |
|----------|---------|
| `SECRET_KEY` | JWT signing secret |
| `DATABASE_URL` | Async SQLAlchemy URL |
| `LLM_API_KEY` | Optional OpenAI-compatible key for explanations/chat |
| `LLM_BASE_URL` / `LLM_MODEL` | LLM endpoint & model |
| `NEXT_PUBLIC_API_URL` | Frontend → backend base URL |

Without `LLM_API_KEY`, AlphaMind uses a high-quality rule-based explanation engine.

---

## API Overview

Base path: `/api/v1`

| Group | Endpoints |
|-------|-----------|
| Auth | `POST /auth/register`, `/login`, `/refresh`, `/forgot-password`, `/reset-password`, `GET /auth/me` |
| Stocks | `GET /stocks/search`, `/stocks/overview`, `/stocks/{symbol}`, `/stocks/{symbol}/history` |
| Predictions | `POST /predictions`, `GET /predictions/metrics` |
| Indicators | `GET /indicators/{symbol}` |
| Backtest | `POST /backtest` |
| Portfolio | `GET /portfolio`, `POST/PATCH/DELETE /portfolio/holdings`, `GET /portfolio/advisor` |
| Watchlist | `GET/POST /watchlist`, `PATCH/DELETE /watchlist/{id}` |
| Sentiment | `GET /sentiment?symbol=` |
| Chat | `POST /chat`, `GET /chat/history` |
| Analytics | `GET /analytics/dashboard` |
| Settings | `GET/PATCH /users/settings` |

Full reference: [`docs/api/API.md`](./docs/api/API.md)

---

## Architecture

See [`docs/architecture/ARCHITECTURE.md`](./docs/architecture/ARCHITECTURE.md) and ER diagram in [`docs/architecture/ER.md`](./docs/architecture/ER.md).

```
┌─────────────┐     JWT      ┌──────────────┐      ┌────────────┐
│  Next.js UI │ ───────────► │   FastAPI    │ ───► │ PostgreSQL │
└─────────────┘              │  API Layer   │      └────────────┘
                             └──────┬───────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              ▼                     ▼                     ▼
        Market Data           ML Ensemble           Sentiment
         (yfinance)        RF/XGB/LGBM/LSTM         FinBERT
              │                     │                     │
              └────────────► Explanation Engine ◄─────────┘
                              (LLM / Rules)
```

---

## Disclaimer

AlphaMind AI is an educational / research project. It does **not** provide financial advice. Markets involve risk; always do your own due diligence.

---

## License

MIT — suitable for academic portfolios and placement demonstrations.
