# AlphaMind AI — API Documentation

**Base URL:** `http://localhost:8000/api/v1`  
**Interactive:** [Swagger UI](http://localhost:8000/docs) · [ReDoc](http://localhost:8000/redoc)

All protected endpoints require:

```
Authorization: Bearer <access_token>
```

---

## Authentication

### Register
`POST /auth/register`

```json
{ "email": "user@mail.com", "username": "trader1", "password": "Secret123!", "full_name": "Ada" }
```

### Login
`POST /auth/login`

```json
{ "email": "demo@alphamind.ai", "password": "Demo@1234" }
```

**Response**

```json
{ "access_token": "...", "refresh_token": "...", "token_type": "bearer" }
```

### Refresh
`POST /auth/refresh` → `{ "refresh_token": "..." }`

### Forgot / Reset Password
`POST /auth/forgot-password` → `{ "email": "..." }`  
`POST /auth/reset-password` → `{ "token": "...", "new_password": "..." }`

### Me
`GET /auth/me`

---

## Stocks

| Method | Path | Description |
|--------|------|-------------|
| GET | `/stocks/search?q=AAP` | Symbol search |
| GET | `/stocks/overview` | Indices, movers, mood, heatmap |
| GET | `/stocks/{symbol}` | Full quote + fundamentals |
| GET | `/stocks/{symbol}/history?timeframe=3M` | OHLCV bars (`1D`…`5Y`) |

---

## Predictions & Indicators

### Predict trend
`POST /predictions` **(auth)**

```json
{ "symbol": "AAPL", "model": "ensemble", "include_explanation": true }
```

**Models:** `ensemble` | `random_forest` | `xgboost` | `lightgbm` | `lstm`

**Response highlights:** `trend`, `confidence`, `probabilities`, `feature_importance`, `expected_volatility`, `reason[]`, `explanation`, `model_comparison`

### Model metrics
`GET /predictions/metrics?symbol=AAPL`

### Indicators
`GET /indicators/{symbol}?timeframe=3M`

### Backtest
`POST /backtest` **(auth)**

```json
{ "symbol": "AAPL", "strategy": "macd", "period": "1y", "initial_capital": 10000 }
```

**Strategies:** `rsi` | `macd` | `ema_crossover` | `sma_crossover` | `buy_hold`

---

## Portfolio

| Method | Path | Auth |
|--------|------|------|
| GET | `/portfolio` | yes |
| POST | `/portfolio/holdings` | yes |
| PATCH | `/portfolio/holdings/{id}` | yes |
| DELETE | `/portfolio/holdings/{id}` | yes |
| GET | `/portfolio/advisor` | yes |

**Add holding**

```json
{ "symbol": "NVDA", "quantity": 5, "avg_buy_price": 420.5 }
```

---

## Watchlist

| Method | Path |
|--------|------|
| GET | `/watchlist` |
| POST | `/watchlist` |
| PATCH | `/watchlist/{id}` |
| DELETE | `/watchlist/{id}` |

```json
{ "symbol": "TSLA", "is_favorite": true, "ai_alert_enabled": true }
```

---

## Sentiment

`GET /sentiment?symbol=AAPL`

Returns `positive_pct`, `neutral_pct`, `negative_pct`, `headlines`, `ai_summary`, `timeline`.

---

## Chat

`POST /chat`

```json
{ "message": "Why is Tesla falling?", "session_id": null, "context_symbol": "TSLA" }
```

`GET /chat/history?session_id=...`

---

## Analytics & Settings

`GET /analytics/dashboard` — aggregated dashboard payload  
`GET /users/settings` · `PATCH /users/settings`

---

## Error Format

```json
{ "detail": "Invalid email or password" }
```

| Code | Meaning |
|------|---------|
| 400 | Validation / business rule |
| 401 | Missing/invalid JWT |
| 403 | Disabled account |
| 404 | Resource not found |
| 500 | Unhandled server error |
