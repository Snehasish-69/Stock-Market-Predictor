"""Portfolio schemas."""

from datetime import datetime
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field


class HoldingCreate(BaseModel):
    symbol: str
    quantity: Decimal = Field(gt=0)
    avg_buy_price: Decimal = Field(gt=0)
    company_name: Optional[str] = None
    sector: Optional[str] = None
    notes: Optional[str] = None


class HoldingUpdate(BaseModel):
    quantity: Optional[Decimal] = Field(default=None, gt=0)
    avg_buy_price: Optional[Decimal] = Field(default=None, gt=0)
    notes: Optional[str] = None


class HoldingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    symbol: str
    company_name: Optional[str] = None
    sector: Optional[str] = None
    quantity: Decimal
    avg_buy_price: Decimal
    current_price: Optional[float] = None
    market_value: Optional[float] = None
    cost_basis: Optional[float] = None
    pnl: Optional[float] = None
    pnl_percent: Optional[float] = None
    weight: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime


class PortfolioSummary(BaseModel):
    total_value: float
    total_cost: float
    todays_pnl: float
    todays_pnl_percent: float
    total_pnl: float
    total_pnl_percent: float
    risk_score: float
    diversification_score: float
    holdings: List[HoldingOut]
    allocation: List[dict]
    sector_allocation: List[dict]


class AdvisorResponse(BaseModel):
    diversification_suggestions: List[str]
    risk_reduction_ideas: List[str]
    rebalancing_suggestions: List[str]
    sector_concentration: List[dict]
    expected_volatility: float
    overall_assessment: str
