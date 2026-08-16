"""Sentiment, chat, analytics, user settings endpoints."""

from fastapi import APIRouter, Query
from sqlalchemy import select

from app.core.config import settings as app_settings
from app.core.deps import CurrentUser, DbSession
from app.models.prediction import Prediction
from app.models.settings import UserSettings
from app.models.watchlist import WatchlistItem
from app.schemas.common import (
    ChatHistoryItem,
    ChatRequest,
    ChatResponse,
    DashboardAnalytics,
    SentimentResponse,
    SettingsOut,
    SettingsUpdate,
)
from app.services.chat import chat_service
from app.services.market_data import market_data_service
from app.services.portfolio import portfolio_service
from app.services.sentiment import sentiment_service

router = APIRouter(tags=["Sentiment, Chat & Analytics"])


@router.get("/system/ai-status")
async def ai_status():
    return {
        "llm_connected": bool(app_settings.LLM_API_KEY),
        "model": app_settings.LLM_MODEL,
        "provider": app_settings.LLM_BASE_URL,
    }


@router.get("/sentiment", response_model=SentimentResponse)
async def get_sentiment(symbol: str | None = None):
    return sentiment_service.analyze(symbol)


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, db: DbSession, user: CurrentUser):
    return await chat_service.chat(
        db,
        user.id,
        payload.message,
        session_id=payload.session_id,
        context_symbol=payload.context_symbol,
    )


@router.get("/chat/history", response_model=list[ChatHistoryItem])
async def chat_history(
    db: DbSession,
    user: CurrentUser,
    session_id: str | None = None,
    limit: int = Query(50, ge=1, le=200),
):
    return await chat_service.history(db, user.id, session_id=session_id, limit=limit)


@router.get("/analytics/dashboard", response_model=DashboardAnalytics)
async def dashboard_analytics(db: DbSession, user: CurrentUser):
    overview = market_data_service.get_market_overview()
    portfolio = await portfolio_service.get_summary(db, user.id)
    wl = await db.execute(select(WatchlistItem).where(WatchlistItem.user_id == user.id))
    watch_count = len(list(wl.scalars().all()))
    preds = await db.execute(
        select(Prediction)
        .where(Prediction.user_id == user.id)
        .order_by(Prediction.created_at.desc())
        .limit(5)
    )
    insights = [
        {
            "symbol": p.symbol,
            "trend": p.trend,
            "confidence": p.confidence,
            "explanation": (p.explanation or "")[:180],
            "created_at": p.created_at.isoformat() if p.created_at else None,
        }
        for p in preds.scalars().all()
    ]
    if not insights:
        insights = [
            {
                "symbol": g.symbol,
                "trend": "bullish" if g.change_percent > 0 else "bearish",
                "confidence": min(85, 50 + abs(g.change_percent) * 5),
                "explanation": f"{g.symbol} showing notable move of {g.change_percent:.2f}% today.",
                "created_at": None,
            }
            for g in overview.top_gainers[:3]
        ]

    return DashboardAnalytics(
        portfolio_value=portfolio.total_value,
        todays_gain_loss=portfolio.todays_pnl,
        todays_gain_loss_pct=portfolio.todays_pnl_percent,
        ai_market_mood=overview.ai_market_mood,
        ai_market_mood_score=overview.ai_market_mood_score,
        watchlist_count=watch_count,
        recent_insights=insights,
        top_gainers=[g.model_dump() for g in overview.top_gainers],
        top_losers=[g.model_dump() for g in overview.top_losers],
        heatmap=overview.heatmap,
        market_overview={"indices": overview.indices},
    )


@router.get("/users/settings", response_model=SettingsOut)
async def get_settings(db: DbSession, user: CurrentUser):
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == user.id))
    settings = result.scalar_one_or_none()
    if not settings:
        settings = UserSettings(user_id=user.id)
        db.add(settings)
        await db.flush()
    return settings


@router.patch("/users/settings", response_model=SettingsOut)
async def update_settings(payload: SettingsUpdate, db: DbSession, user: CurrentUser):
    result = await db.execute(select(UserSettings).where(UserSettings.user_id == user.id))
    settings = result.scalar_one_or_none()
    if not settings:
        settings = UserSettings(user_id=user.id)
        db.add(settings)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(settings, field, value)
    await db.flush()
    await db.refresh(settings)
    return settings
