"""Prediction and indicator schemas."""

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    symbol: str = Field(min_length=1, max_length=20)
    model: str = Field(default="ensemble", description="lstm|xgboost|random_forest|lightgbm|ensemble")
    include_explanation: bool = True


class PredictionResponse(BaseModel):
    symbol: str
    trend: str
    confidence: float
    probabilities: Dict[str, float]
    model_used: str
    feature_importance: Dict[str, float]
    expected_volatility: float
    reason: List[str]
    explanation: str
    indicators_snapshot: Dict[str, Any]
    model_comparison: Optional[Dict[str, Any]] = None
    created_at: datetime


class IndicatorResponse(BaseModel):
    symbol: str
    timeframe: str
    rsi: Optional[float] = None
    macd: Optional[Dict[str, float]] = None
    ema_12: Optional[float] = None
    ema_26: Optional[float] = None
    sma_20: Optional[float] = None
    sma_50: Optional[float] = None
    sma_200: Optional[float] = None
    vwap: Optional[float] = None
    atr: Optional[float] = None
    bollinger: Optional[Dict[str, float]] = None
    adx: Optional[float] = None
    stochastic_rsi: Optional[Dict[str, float]] = None
    support: Optional[float] = None
    resistance: Optional[float] = None
    ma_crossover: Optional[str] = None
    series: Dict[str, List[Any]] = Field(default_factory=dict)


class ModelMetrics(BaseModel):
    model: str
    rmse: float
    mae: float
    accuracy: float
    precision: float
    recall: float
    f1: float


class BacktestRequest(BaseModel):
    symbol: str
    strategy: str = Field(description="rsi|macd|ema_crossover|sma_crossover|buy_hold")
    period: str = "1y"
    initial_capital: float = 10000.0


class BacktestTrade(BaseModel):
    date: str
    side: str
    price: float
    quantity: float
    pnl: Optional[float] = None


class BacktestResponse(BaseModel):
    symbol: str
    strategy: str
    win_rate: float
    total_profit: float
    total_loss: float
    net_pnl: float
    sharpe_ratio: float
    max_drawdown: float
    total_trades: int
    equity_curve: List[Dict[str, Any]]
    trades: List[BacktestTrade]
