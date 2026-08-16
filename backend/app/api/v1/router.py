"""API v1 router aggregation."""

from fastapi import APIRouter

from app.api.v1.endpoints import analytics, auth, portfolio, predictions, stocks, watchlist

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(stocks.router)
api_router.include_router(predictions.router)
api_router.include_router(portfolio.router)
api_router.include_router(watchlist.router)
api_router.include_router(analytics.router)
