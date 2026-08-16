"""Market data service using yfinance with graceful fallbacks."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd
import yfinance as yf

from app.core.logging import get_logger
from app.schemas.stock import CandleBar, MarketMover, MarketOverview, StockHistory, StockQuote, StockSearchResult

logger = get_logger(__name__)

DEFAULT_UNIVERSE = [
    "AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA", "JPM",
    "V", "JNJ", "WMT", "PG", "MA", "UNH", "HD", "DIS", "BAC", "XOM",
    "NFLX", "AMD", "INTC", "CRM", "ORCL", "CSCO", "KO", "PEP",
]

INDEX_MAP = {
    "^GSPC": "S&P 500",
    "^DJI": "Dow Jones",
    "^IXIC": "NASDAQ",
    "^VIX": "VIX",
}


class MarketDataService:
    """Fetches quotes, history, and market overview."""

    def get_quote(self, symbol: str) -> StockQuote:
        symbol = symbol.upper().strip()
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info or {}
            hist = ticker.history(period="5d")
            if hist.empty:
                return self._synthetic_quote(symbol)

            last = hist.iloc[-1]
            prev = hist.iloc[-2] if len(hist) > 1 else last
            current = float(last["Close"])
            prev_close = float(prev["Close"])
            change = current - prev_close
            change_pct = (change / prev_close * 100) if prev_close else 0.0

            return StockQuote(
                symbol=symbol,
                company_name=info.get("shortName") or info.get("longName") or symbol,
                current_price=round(current, 4),
                open=round(float(last["Open"]), 4),
                high=round(float(last["High"]), 4),
                low=round(float(last["Low"]), 4),
                previous_close=round(prev_close, 4),
                change=round(change, 4),
                change_percent=round(change_pct, 4),
                volume=int(last["Volume"]) if not pd.isna(last["Volume"]) else None,
                market_cap=info.get("marketCap"),
                pe_ratio=info.get("trailingPE") or info.get("forwardPE"),
                eps=info.get("trailingEps"),
                dividend_yield=(info.get("dividendYield") or 0) * 100 if info.get("dividendYield") else None,
                week_52_high=info.get("fiftyTwoWeekHigh"),
                week_52_low=info.get("fiftyTwoWeekLow"),
                sector=info.get("sector"),
                industry=info.get("industry"),
                currency=info.get("currency") or "USD",
            )
        except Exception as exc:
            logger.warning("Quote fetch failed for %s: %s — using synthetic", symbol, exc)
            return self._synthetic_quote(symbol)

    def get_history(self, symbol: str, timeframe: str = "3mo") -> StockHistory:
        symbol = symbol.upper().strip()
        period_map = {
            "1D": ("5d", "5m"),
            "5D": ("5d", "15m"),
            "1M": ("1mo", "1d"),
            "3M": ("3mo", "1d"),
            "6M": ("6mo", "1d"),
            "1Y": ("1y", "1d"),
            "5Y": ("5y", "1wk"),
        }
        period, interval = period_map.get(timeframe.upper(), ("3mo", "1d"))
        try:
            df = yf.Ticker(symbol).history(period=period, interval=interval)
            if df.empty:
                df = self._synthetic_ohlcv(symbol, days=90)
            bars = [
                CandleBar(
                    time=idx.isoformat() if hasattr(idx, "isoformat") else str(idx),
                    open=round(float(row["Open"]), 4),
                    high=round(float(row["High"]), 4),
                    low=round(float(row["Low"]), 4),
                    close=round(float(row["Close"]), 4),
                    volume=float(row["Volume"]),
                )
                for idx, row in df.iterrows()
            ]
            return StockHistory(symbol=symbol, timeframe=timeframe, bars=bars)
        except Exception as exc:
            logger.warning("History fetch failed for %s: %s", symbol, exc)
            df = self._synthetic_ohlcv(symbol, days=90)
            bars = [
                CandleBar(
                    time=idx.isoformat(),
                    open=round(float(row["Open"]), 4),
                    high=round(float(row["High"]), 4),
                    low=round(float(row["Low"]), 4),
                    close=round(float(row["Close"]), 4),
                    volume=float(row["Volume"]),
                )
                for idx, row in df.iterrows()
            ]
            return StockHistory(symbol=symbol, timeframe=timeframe, bars=bars)

    def get_ohlcv_df(self, symbol: str, period: str = "2y") -> pd.DataFrame:
        symbol = symbol.upper().strip()
        try:
            df = yf.Ticker(symbol).history(period=period)
            if not df.empty:
                df = df.rename(columns=str.title)
                return df[["Open", "High", "Low", "Close", "Volume"]].dropna()
        except Exception as exc:
            logger.warning("OHLCV fetch failed for %s: %s", symbol, exc)
        return self._synthetic_ohlcv(symbol, days=500)

    def search(self, query: str, limit: int = 10) -> List[StockSearchResult]:
        q = query.upper().strip()
        results: List[StockSearchResult] = []
        # Prefer exact / prefix matches from curated universe + yfinance lookup
        for sym in DEFAULT_UNIVERSE:
            if q in sym:
                quote = self.get_quote(sym)
                results.append(
                    StockSearchResult(
                        symbol=sym,
                        name=quote.company_name or sym,
                        exchange="NASDAQ/NYSE",
                        type="EQUITY",
                    )
                )
        if not results and q:
            try:
                quote = self.get_quote(q)
                results.append(
                    StockSearchResult(
                        symbol=q,
                        name=quote.company_name or q,
                        exchange="US",
                        type="EQUITY",
                    )
                )
            except Exception:
                pass
        return results[:limit]

    def get_market_overview(self) -> MarketOverview:
        movers = []
        for sym in DEFAULT_UNIVERSE[:16]:
            q = self.get_quote(sym)
            movers.append(
                MarketMover(
                    symbol=sym,
                    name=q.company_name,
                    price=q.current_price,
                    change_percent=q.change_percent or 0.0,
                    volume=q.volume,
                )
            )
        sorted_m = sorted(movers, key=lambda m: m.change_percent, reverse=True)
        gainers = sorted_m[:5]
        losers = list(reversed(sorted_m[-5:]))

        indices = []
        for ticker, name in INDEX_MAP.items():
            try:
                q = self.get_quote(ticker)
                indices.append(
                    {
                        "symbol": ticker,
                        "name": name,
                        "price": q.current_price,
                        "change_percent": q.change_percent,
                    }
                )
            except Exception:
                indices.append({"symbol": ticker, "name": name, "price": 0, "change_percent": 0})

        avg_change = float(np.mean([m.change_percent for m in movers])) if movers else 0.0
        if avg_change > 0.5:
            mood, score = "Bullish", min(100.0, 55 + avg_change * 8)
        elif avg_change < -0.5:
            mood, score = "Bearish", max(0.0, 45 + avg_change * 8)
        else:
            mood, score = "Neutral", 50.0 + avg_change * 5

        heatmap = [
            {
                "symbol": m.symbol,
                "name": m.name,
                "change_percent": m.change_percent,
                "value": abs(m.change_percent) + 1,
            }
            for m in movers
        ]

        return MarketOverview(
            indices=indices,
            top_gainers=gainers,
            top_losers=losers,
            ai_market_mood=mood,
            ai_market_mood_score=round(score, 2),
            heatmap=heatmap,
        )

    def _synthetic_ohlcv(self, symbol: str, days: int = 252) -> pd.DataFrame:
        """Deterministic synthetic OHLCV for offline / demo reliability."""
        seed = sum(ord(c) for c in symbol) % 10_000
        rng = np.random.default_rng(seed)
        dates = pd.date_range(end=datetime.utcnow(), periods=days, freq="B")
        returns = rng.normal(0.0004, 0.015, size=days)
        close = 100 * np.exp(np.cumsum(returns))
        open_ = close * (1 + rng.normal(0, 0.002, days))
        high = np.maximum(open_, close) * (1 + rng.uniform(0.001, 0.01, days))
        low = np.minimum(open_, close) * (1 - rng.uniform(0.001, 0.01, days))
        volume = rng.integers(1_000_000, 20_000_000, days)
        return pd.DataFrame(
            {"Open": open_, "High": high, "Low": low, "Close": close, "Volume": volume},
            index=dates,
        )

    def _synthetic_quote(self, symbol: str) -> StockQuote:
        df = self._synthetic_ohlcv(symbol, days=30)
        last = df.iloc[-1]
        prev = df.iloc[-2]
        current = float(last["Close"])
        prev_close = float(prev["Close"])
        change = current - prev_close
        return StockQuote(
            symbol=symbol,
            company_name=f"{symbol} Inc.",
            current_price=round(current, 4),
            open=round(float(last["Open"]), 4),
            high=round(float(last["High"]), 4),
            low=round(float(last["Low"]), 4),
            previous_close=round(prev_close, 4),
            change=round(change, 4),
            change_percent=round(change / prev_close * 100, 4),
            volume=int(last["Volume"]),
            market_cap=round(current * 1e9, 0),
            pe_ratio=22.5,
            eps=round(current / 22.5, 2),
            dividend_yield=1.2,
            week_52_high=round(float(df["High"].max()), 4),
            week_52_low=round(float(df["Low"].min()), 4),
            sector="Technology",
            industry="Software",
        )


market_data_service = MarketDataService()
