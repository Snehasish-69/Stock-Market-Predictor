"""Portfolio analytics service."""

from __future__ import annotations

from decimal import Decimal
from typing import List

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.portfolio import PortfolioHolding
from app.schemas.portfolio import AdvisorResponse, HoldingOut, PortfolioSummary
from app.services.explanation import explanation_service
from app.services.market_data import market_data_service


class PortfolioService:
    async def get_summary(self, db: AsyncSession, user_id: int) -> PortfolioSummary:
        result = await db.execute(
            select(PortfolioHolding).where(PortfolioHolding.user_id == user_id)
        )
        holdings = list(result.scalars().all())
        enriched: List[HoldingOut] = []
        total_value = 0.0
        total_cost = 0.0
        todays_pnl = 0.0

        for h in holdings:
            quote = market_data_service.get_quote(h.symbol)
            qty = float(h.quantity)
            avg = float(h.avg_buy_price)
            price = quote.current_price
            mv = qty * price
            cost = qty * avg
            pnl = mv - cost
            pnl_pct = (pnl / cost * 100) if cost else 0.0
            day_chg = (quote.change_percent or 0) / 100 * mv
            todays_pnl += day_chg
            total_value += mv
            total_cost += cost
            enriched.append(
                HoldingOut(
                    id=h.id,
                    symbol=h.symbol,
                    company_name=h.company_name or quote.company_name,
                    sector=h.sector or quote.sector or "Unknown",
                    quantity=h.quantity,
                    avg_buy_price=h.avg_buy_price,
                    current_price=price,
                    market_value=round(mv, 2),
                    cost_basis=round(cost, 2),
                    pnl=round(pnl, 2),
                    pnl_percent=round(pnl_pct, 2),
                    weight=0.0,
                    created_at=h.created_at,
                )
            )

        for e in enriched:
            e.weight = round((e.market_value or 0) / total_value * 100, 2) if total_value else 0.0

        # Sector allocation
        sector_map: dict[str, float] = {}
        for e in enriched:
            sector_map[e.sector or "Unknown"] = sector_map.get(e.sector or "Unknown", 0.0) + (e.market_value or 0)
        sector_allocation = [
            {"sector": k, "value": round(v, 2), "weight": round(v / total_value * 100, 2) if total_value else 0}
            for k, v in sorted(sector_map.items(), key=lambda x: -x[1])
        ]
        allocation = [
            {"symbol": e.symbol, "value": e.market_value, "weight": e.weight}
            for e in enriched
        ]

        # Risk & diversification heuristics
        weights = [e.weight or 0 for e in enriched]
        herfindahl = sum((w / 100) ** 2 for w in weights) if weights else 1.0
        diversification = max(0.0, min(100.0, (1 - herfindahl) * 120))
        # Risk: concentration + volatility proxy via position count
        max_w = max(weights) if weights else 100
        risk = min(100.0, 30 + max_w * 0.5 + (100 - diversification) * 0.3)

        total_pnl = total_value - total_cost
        total_pnl_pct = (total_pnl / total_cost * 100) if total_cost else 0.0
        todays_pct = (todays_pnl / total_value * 100) if total_value else 0.0

        return PortfolioSummary(
            total_value=round(total_value, 2),
            total_cost=round(total_cost, 2),
            todays_pnl=round(todays_pnl, 2),
            todays_pnl_percent=round(todays_pct, 2),
            total_pnl=round(total_pnl, 2),
            total_pnl_percent=round(total_pnl_pct, 2),
            risk_score=round(risk, 1),
            diversification_score=round(diversification, 1),
            holdings=enriched,
            allocation=allocation,
            sector_allocation=sector_allocation,
        )

    async def advisor(self, db: AsyncSession, user_id: int) -> AdvisorResponse:
        summary = await self.get_summary(db, user_id)
        payload = explanation_service.explain_portfolio(summary.model_dump(mode="json"))
        return AdvisorResponse(**payload)


portfolio_service = PortfolioService()
