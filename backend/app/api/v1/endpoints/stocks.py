"""Stock market data endpoints."""

from fastapi import APIRouter, Query

from app.schemas.stock import MarketOverview, StockHistory, StockQuote, StockSearchResult
from app.services.market_data import market_data_service

router = APIRouter(prefix="/stocks", tags=["Stocks"])


@router.get("/search", response_model=list[StockSearchResult])
async def search_stocks(q: str = Query(min_length=1), limit: int = Query(10, ge=1, le=25)):
    return market_data_service.search(q, limit=limit)


@router.get("/overview", response_model=MarketOverview)
async def market_overview():
    return market_data_service.get_market_overview()


@router.get("/{symbol}", response_model=StockQuote)
async def get_stock(symbol: str):
    return market_data_service.get_quote(symbol)


@router.get("/{symbol}/history", response_model=StockHistory)
async def get_history(symbol: str, timeframe: str = Query("3M")):
    return market_data_service.get_history(symbol, timeframe=timeframe)
