"""Stock-related Pydantic schemas."""

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class StockQuote(BaseModel):
    symbol: str
    company_name: Optional[str] = None
    current_price: float
    open: Optional[float] = None
    high: Optional[float] = None
    low: Optional[float] = None
    previous_close: Optional[float] = None
    change: Optional[float] = None
    change_percent: Optional[float] = None
    volume: Optional[int] = None
    market_cap: Optional[float] = None
    pe_ratio: Optional[float] = None
    eps: Optional[float] = None
    dividend_yield: Optional[float] = None
    week_52_high: Optional[float] = None
    week_52_low: Optional[float] = None
    sector: Optional[str] = None
    industry: Optional[str] = None
    currency: str = "USD"


class CandleBar(BaseModel):
    time: str
    open: float
    high: float
    low: float
    close: float
    volume: float


class StockHistory(BaseModel):
    symbol: str
    timeframe: str
    bars: List[CandleBar]


class StockSearchResult(BaseModel):
    symbol: str
    name: str
    exchange: Optional[str] = None
    type: Optional[str] = None


class MarketMover(BaseModel):
    symbol: str
    name: Optional[str] = None
    price: float
    change_percent: float
    volume: Optional[int] = None


class MarketOverview(BaseModel):
    indices: List[Dict[str, Any]]
    top_gainers: List[MarketMover]
    top_losers: List[MarketMover]
    ai_market_mood: str
    ai_market_mood_score: float
    heatmap: List[Dict[str, Any]]
