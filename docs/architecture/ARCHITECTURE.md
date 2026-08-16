# AlphaMind AI — System Architecture

## 1. High-Level Overview

AlphaMind AI is a layered SaaS platform:

1. **Presentation** — Next.js 15 App Router SPA/SSR hybrid
2. **API Gateway** — FastAPI REST (`/api/v1`) with JWT auth
3. **Domain Services** — Market data, indicators, prediction, sentiment, portfolio, chat
4. **ML Layer** — Ensemble classifiers + optional FinBERT / LLM
5. **Persistence** — PostgreSQL via SQLAlchemy async

```mermaid
flowchart TB
  subgraph Client
    UI[Next.js Dashboard]
  end
  subgraph API
    Auth[Auth JWT]
    Stocks[Stocks]
    Pred[Predictions]
    Port[Portfolio]
    Sent[Sentiment]
    Chat[Chat RAG]
  end
  subgraph Intelligence
    IND[Technical Indicators]
    ENS[Ensemble ML]
    FB[FinBERT]
    LLM[Explanation LLM]
  end
  subgraph Data
    YF[Yahoo Finance]
    PG[(PostgreSQL)]
    RD[(Redis)]
  end
  UI --> Auth & Stocks & Pred & Port & Sent & Chat
  Stocks --> YF
  Pred --> IND --> ENS
  Pred --> LLM
  Sent --> FB
  Sent --> YF
  Chat --> IND & Pred & Sent & LLM
  Auth & Port & Chat --> PG
```

## 2. Backend Clean Architecture

```
backend/app/
  api/v1/endpoints/   # Controllers (thin)
  schemas/            # Pydantic DTOs / validation
  services/           # Business logic
  models/             # SQLAlchemy ORM
  core/               # Config, security, deps, logging
  db/                 # Engine & session
```

**SOLID practices**

- Single responsibility per service (`MarketDataService`, `PredictionService`, …)
- Dependency injection via FastAPI `Depends`
- Interface-like service singletons consumed by routers
- Open for extension (new strategies / models) without changing routers

## 3. ML Prediction Pipeline

1. Fetch OHLCV (live `yfinance` or synthetic fallback)
2. Engineer features: RSI, MACD, SMA/EMA, ATR, ADX, StochRSI, volume ratio, returns, volatility
3. Label next-5-day trend: bullish / bearish / sideways (±2% threshold)
4. Train / cache: Random Forest, XGBoost, LightGBM, LSTM (TF) or MLP fallback
5. Ensemble vote → confidence + probabilities
6. Feature importance + rule reasons → Explanation Engine

## 4. Explanation Engine

- If `LLM_API_KEY` is set → OpenAI-compatible chat completions
- Else → deterministic narrative from indicator confluence

## 5. Security

- Bcrypt password hashing
- JWT access + refresh tokens
- Protected routes via `HTTPBearer`
- CORS allow-list
- Password-reset tokens with expiry (dev token returned when SMTP unset)

## 6. Deployment

Docker Compose orchestrates `db`, `redis`, `backend`, `frontend`.  
Backend image installs ML stack; frontend uses Next.js standalone output.

## 7. Failure Modes & Resilience

| Dependency | Fallback |
|------------|----------|
| Yahoo Finance down | Deterministic synthetic OHLCV |
| TensorFlow missing | MLPClassifier as LSTM stand-in |
| FinBERT missing | Lexicon sentiment |
| LLM missing | Rule-based explanations |
| Empty news | Curated demo headlines |

This keeps demos reliable for viva / placement interviews offline or under API rate limits.
