"""Watchlist endpoints."""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.models.watchlist import WatchlistItem
from app.schemas.common import WatchlistCreate, WatchlistOut, WatchlistUpdate
from app.services.market_data import market_data_service
from app.services.prediction import prediction_service

router = APIRouter(prefix="/watchlist", tags=["Watchlist"])


@router.get("", response_model=list[WatchlistOut])
async def list_watchlist(db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(WatchlistItem).where(WatchlistItem.user_id == user.id).order_by(WatchlistItem.created_at.desc())
    )
    items = list(result.scalars().all())
    out = []
    for item in items:
        quote = market_data_service.get_quote(item.symbol)
        out.append(
            WatchlistOut(
                id=item.id,
                symbol=item.symbol,
                company_name=item.company_name or quote.company_name,
                is_favorite=item.is_favorite,
                ai_alert_enabled=item.ai_alert_enabled,
                ai_alert_status=item.ai_alert_status,
                notes=item.notes,
                current_price=quote.current_price,
                change_percent=quote.change_percent,
                created_at=item.created_at,
            )
        )
    return out


@router.post("", response_model=WatchlistOut, status_code=status.HTTP_201_CREATED)
async def add_watchlist(payload: WatchlistCreate, db: DbSession, user: CurrentUser):
    symbol = payload.symbol.upper()
    existing = await db.execute(
        select(WatchlistItem).where(WatchlistItem.user_id == user.id, WatchlistItem.symbol == symbol)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Symbol already in watchlist")

    quote = market_data_service.get_quote(symbol)
    alert_status = None
    try:
        pred = prediction_service.predict(symbol, include_explanation=False)
        alert_status = pred.trend
    except Exception:
        alert_status = "neutral"

    item = WatchlistItem(
        user_id=user.id,
        symbol=symbol,
        company_name=payload.company_name or quote.company_name,
        is_favorite=payload.is_favorite,
        ai_alert_enabled=payload.ai_alert_enabled,
        ai_alert_status=alert_status,
        notes=payload.notes,
    )
    db.add(item)
    await db.flush()
    await db.refresh(item)
    return WatchlistOut(
        id=item.id,
        symbol=item.symbol,
        company_name=item.company_name,
        is_favorite=item.is_favorite,
        ai_alert_enabled=item.ai_alert_enabled,
        ai_alert_status=item.ai_alert_status,
        notes=item.notes,
        current_price=quote.current_price,
        change_percent=quote.change_percent,
        created_at=item.created_at,
    )


@router.patch("/{item_id}", response_model=WatchlistOut)
async def update_watchlist(item_id: int, payload: WatchlistUpdate, db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(WatchlistItem).where(WatchlistItem.id == item_id, WatchlistItem.user_id == user.id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Watchlist item not found")
    if payload.is_favorite is not None:
        item.is_favorite = payload.is_favorite
    if payload.ai_alert_enabled is not None:
        item.ai_alert_enabled = payload.ai_alert_enabled
    if payload.notes is not None:
        item.notes = payload.notes
    await db.flush()
    quote = market_data_service.get_quote(item.symbol)
    return WatchlistOut(
        id=item.id,
        symbol=item.symbol,
        company_name=item.company_name,
        is_favorite=item.is_favorite,
        ai_alert_enabled=item.ai_alert_enabled,
        ai_alert_status=item.ai_alert_status,
        notes=item.notes,
        current_price=quote.current_price,
        change_percent=quote.change_percent,
        created_at=item.created_at,
    )


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_watchlist(item_id: int, db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(WatchlistItem).where(WatchlistItem.id == item_id, WatchlistItem.user_id == user.id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Watchlist item not found")
    await db.delete(item)
    await db.flush()
