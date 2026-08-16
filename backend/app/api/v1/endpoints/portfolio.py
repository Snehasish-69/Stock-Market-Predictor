"""Portfolio and AI advisor endpoints."""

from decimal import Decimal

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.models.portfolio import PortfolioHolding, Transaction
from app.schemas.portfolio import (
    AdvisorResponse,
    HoldingCreate,
    HoldingOut,
    HoldingUpdate,
    PortfolioSummary,
)
from app.services.market_data import market_data_service
from app.services.portfolio import portfolio_service

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])


@router.get("", response_model=PortfolioSummary)
async def get_portfolio(db: DbSession, user: CurrentUser):
    return await portfolio_service.get_summary(db, user.id)


@router.post("/holdings", response_model=HoldingOut, status_code=status.HTTP_201_CREATED)
async def add_holding(payload: HoldingCreate, db: DbSession, user: CurrentUser):
    quote = market_data_service.get_quote(payload.symbol)
    existing = await db.execute(
        select(PortfolioHolding).where(
            PortfolioHolding.user_id == user.id,
            PortfolioHolding.symbol == payload.symbol.upper(),
        )
    )
    holding = existing.scalar_one_or_none()
    if holding:
        # Weighted average cost
        old_qty = float(holding.quantity)
        new_qty = float(payload.quantity)
        total_qty = old_qty + new_qty
        holding.avg_buy_price = Decimal(
            str(
                (old_qty * float(holding.avg_buy_price) + new_qty * float(payload.avg_buy_price))
                / total_qty
            )
        )
        holding.quantity = Decimal(str(total_qty))
    else:
        holding = PortfolioHolding(
            user_id=user.id,
            symbol=payload.symbol.upper(),
            company_name=payload.company_name or quote.company_name,
            sector=payload.sector or quote.sector,
            quantity=payload.quantity,
            avg_buy_price=payload.avg_buy_price,
            notes=payload.notes,
        )
        db.add(holding)

    db.add(
        Transaction(
            user_id=user.id,
            symbol=payload.symbol.upper(),
            transaction_type="BUY",
            quantity=payload.quantity,
            price=payload.avg_buy_price,
        )
    )
    await db.flush()
    await db.refresh(holding)
    return HoldingOut(
        id=holding.id,
        symbol=holding.symbol,
        company_name=holding.company_name,
        sector=holding.sector,
        quantity=holding.quantity,
        avg_buy_price=holding.avg_buy_price,
        current_price=quote.current_price,
        created_at=holding.created_at,
    )


@router.patch("/holdings/{holding_id}", response_model=HoldingOut)
async def update_holding(holding_id: int, payload: HoldingUpdate, db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(PortfolioHolding).where(
            PortfolioHolding.id == holding_id, PortfolioHolding.user_id == user.id
        )
    )
    holding = result.scalar_one_or_none()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    if payload.quantity is not None:
        holding.quantity = payload.quantity
    if payload.avg_buy_price is not None:
        holding.avg_buy_price = payload.avg_buy_price
    if payload.notes is not None:
        holding.notes = payload.notes
    await db.flush()
    await db.refresh(holding)
    quote = market_data_service.get_quote(holding.symbol)
    return HoldingOut(
        id=holding.id,
        symbol=holding.symbol,
        company_name=holding.company_name,
        sector=holding.sector,
        quantity=holding.quantity,
        avg_buy_price=holding.avg_buy_price,
        current_price=quote.current_price,
        notes=holding.notes,
        created_at=holding.created_at,
    )


@router.delete("/holdings/{holding_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_holding(holding_id: int, db: DbSession, user: CurrentUser):
    result = await db.execute(
        select(PortfolioHolding).where(
            PortfolioHolding.id == holding_id, PortfolioHolding.user_id == user.id
        )
    )
    holding = result.scalar_one_or_none()
    if not holding:
        raise HTTPException(status_code=404, detail="Holding not found")
    await db.delete(holding)
    await db.flush()


@router.get("/advisor", response_model=AdvisorResponse)
async def portfolio_advisor(db: DbSession, user: CurrentUser):
    return await portfolio_service.advisor(db, user.id)
