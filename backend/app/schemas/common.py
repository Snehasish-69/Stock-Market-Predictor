"""Watchlist, sentiment, chat, and analytics schemas."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class WatchlistCreate(BaseModel):
    symbol: str
    company_name: Optional[str] = None
    is_favorite: bool = False
    ai_alert_enabled: bool = True
    notes: Optional[str] = None


class WatchlistUpdate(BaseModel):
    is_favorite: Optional[bool] = None
    ai_alert_enabled: Optional[bool] = None
    notes: Optional[str] = None


class WatchlistOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    symbol: str
    company_name: Optional[str] = None
    is_favorite: bool
    ai_alert_enabled: bool
    ai_alert_status: Optional[str] = None
    notes: Optional[str] = None
    current_price: Optional[float] = None
    change_percent: Optional[float] = None
    created_at: datetime


class SentimentResponse(BaseModel):
    symbol: Optional[str] = None
    positive_pct: float
    neutral_pct: float
    negative_pct: float
    overall_label: str
    overall_score: float
    headlines: List[dict]
    ai_summary: str
    timeline: List[dict]


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    session_id: Optional[str] = None
    context_symbol: Optional[str] = None


class ChatResponse(BaseModel):
    session_id: str
    reply: str
    sources: List[str] = Field(default_factory=list)


class ChatHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    context_symbol: Optional[str] = None
    created_at: datetime


class DashboardAnalytics(BaseModel):
    portfolio_value: float
    todays_gain_loss: float
    todays_gain_loss_pct: float
    ai_market_mood: str
    ai_market_mood_score: float
    watchlist_count: int
    recent_insights: List[dict]
    top_gainers: List[dict]
    top_losers: List[dict]
    heatmap: List[dict]
    market_overview: dict


class SettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    theme: str
    default_timeframe: str
    preferred_model: str
    email_alerts: bool
    ai_alerts: bool
    currency: str
    timezone: str


class SettingsUpdate(BaseModel):
    theme: Optional[str] = Field(default=None, pattern="^(dark|light)$")
    default_timeframe: Optional[str] = Field(default=None, pattern="^(1D|1W|1M|3M|6M|1Y)$")
    preferred_model: Optional[str] = None
    email_alerts: Optional[bool] = None
    ai_alerts: Optional[bool] = None
    currency: Optional[str] = Field(default=None, pattern="^(USD|EUR|GBP|INR)$")
    timezone: Optional[str] = None
