"""Database seed script — creates demo user, portfolio, watchlist.

Run from repo root:
  set PYTHONPATH=backend
  python backend/seed.py

Or inside the backend container:
  python seed.py
"""

from __future__ import annotations

import asyncio
from decimal import Decimal

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal, init_db
from app.models.portfolio import PortfolioHolding, Transaction
from app.models.settings import UserSettings
from app.models.user import User
from app.models.watchlist import WatchlistItem


DEMO_HOLDINGS = [
    ("AAPL", "Apple Inc.", "Technology", "15", "178.50"),
    ("MSFT", "Microsoft Corp.", "Technology", "10", "380.00"),
    ("NVDA", "NVIDIA Corp.", "Technology", "8", "450.00"),
    ("JPM", "JPMorgan Chase", "Financial Services", "20", "145.00"),
    ("JNJ", "Johnson & Johnson", "Healthcare", "12", "155.00"),
]

DEMO_WATCHLIST = ["TSLA", "AMD", "META", "GOOGL", "AMZN"]


async def seed() -> None:
    await init_db()
    async with AsyncSessionLocal() as db:
        result = await db.execute(select(User).where(User.email == "demo@alphamind.ai"))
        user = result.scalar_one_or_none()
        if not user:
            user = User(
                email="demo@alphamind.ai",
                username="demo",
                full_name="Demo Trader",
                hashed_password=hash_password("Demo@1234"),
                is_verified=True,
            )
            db.add(user)
            await db.flush()
            db.add(UserSettings(user_id=user.id))
            print("Created demo user: demo@alphamind.ai / Demo@1234")
        else:
            print("Demo user already exists")

        existing_holdings = await db.execute(
            select(PortfolioHolding).where(PortfolioHolding.user_id == user.id)
        )
        if not list(existing_holdings.scalars().all()):
            for symbol, name, sector, qty, price in DEMO_HOLDINGS:
                db.add(
                    PortfolioHolding(
                        user_id=user.id,
                        symbol=symbol,
                        company_name=name,
                        sector=sector,
                        quantity=Decimal(qty),
                        avg_buy_price=Decimal(price),
                    )
                )
                db.add(
                    Transaction(
                        user_id=user.id,
                        symbol=symbol,
                        transaction_type="BUY",
                        quantity=Decimal(qty),
                        price=Decimal(price),
                    )
                )
            print(f"Seeded {len(DEMO_HOLDINGS)} holdings")

        existing_wl = await db.execute(select(WatchlistItem).where(WatchlistItem.user_id == user.id))
        if not list(existing_wl.scalars().all()):
            for i, symbol in enumerate(DEMO_WATCHLIST):
                db.add(
                    WatchlistItem(
                        user_id=user.id,
                        symbol=symbol,
                        is_favorite=i < 2,
                        ai_alert_enabled=True,
                        ai_alert_status="neutral",
                    )
                )
            print(f"Seeded {len(DEMO_WATCHLIST)} watchlist items")

        await db.commit()
        print("Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
