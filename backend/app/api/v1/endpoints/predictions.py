"""Prediction, indicators, backtest, and model metrics endpoints."""

from fastapi import APIRouter

from app.core.deps import CurrentUser, DbSession
from app.models.prediction import Prediction
from app.schemas.prediction import (
    BacktestRequest,
    BacktestResponse,
    IndicatorResponse,
    ModelMetrics,
    PredictionRequest,
    PredictionResponse,
)
from app.services.backtest import backtest_service
from app.services.indicators import indicator_service
from app.services.prediction import prediction_service

router = APIRouter(tags=["Predictions & Indicators"])


@router.post("/predictions", response_model=PredictionResponse)
async def create_prediction(payload: PredictionRequest, db: DbSession, user: CurrentUser):
    result = prediction_service.predict(
        symbol=payload.symbol,
        model_name=payload.model,
        include_explanation=payload.include_explanation,
    )
    db.add(
        Prediction(
            user_id=user.id,
            symbol=result.symbol,
            trend=result.trend,
            confidence=result.confidence,
            probabilities=result.probabilities,
            model_used=result.model_used,
            feature_importance=result.feature_importance,
            expected_volatility=result.expected_volatility,
            explanation=result.explanation,
            indicators_snapshot=result.indicators_snapshot,
        )
    )
    await db.flush()
    return result


@router.get("/predictions/metrics", response_model=list[ModelMetrics])
async def model_metrics(symbol: str = "AAPL"):
    return prediction_service.get_model_metrics(symbol)


@router.get("/indicators/{symbol}", response_model=IndicatorResponse)
async def get_indicators(symbol: str, timeframe: str = "3M"):
    return indicator_service.get_indicators(symbol, timeframe=timeframe)


@router.post("/backtest", response_model=BacktestResponse)
async def run_backtest(payload: BacktestRequest, user: CurrentUser):
    return backtest_service.run(payload)
