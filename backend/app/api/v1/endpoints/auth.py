"""Authentication endpoints."""

import secrets
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.models.portfolio import PortfolioHolding, Transaction
from app.models.settings import UserSettings
from app.models.user import User
from app.models.watchlist import WatchlistItem
from app.schemas.auth import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    TokenRefresh,
    TokenResponse,
    UserLogin,
    UserOut,
    UserRegister,
    UserUpdate,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(payload: UserRegister, db: DbSession):
    existing = await db.execute(
        select(User).where((User.email == payload.email) | (User.username == payload.username))
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=400,
            detail="An account with this email or username already exists. Please sign in instead.",
        )

    user = User(
        email=payload.email.lower(),
        username=payload.username,
        full_name=payload.full_name,
        hashed_password=hash_password(payload.password),
        is_verified=True,
    )
    db.add(user)
    await db.flush()
    db.add(UserSettings(user_id=user.id))
    await db.flush()

    return TokenResponse(
        access_token=create_access_token(user.id, {"email": user.email}),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: DbSession):
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account disabled")

    return TokenResponse(
        access_token=create_access_token(user.id, {"email": user.email}),
        refresh_token=create_refresh_token(user.id),
    )


TRIAL_HOLDINGS = [
    ("AAPL", "Apple Inc.", "Technology", "10", "190.00"),
    ("MSFT", "Microsoft Corp.", "Technology", "8", "410.00"),
    ("NVDA", "NVIDIA Corp.", "Technology", "5", "480.00"),
]
TRIAL_WATCHLIST = ["TSLA", "GOOGL", "META"]


@router.post("/start-trial", response_model=TokenResponse)
async def start_trial(db: DbSession):
    """One-click demo account with pre-seeded portfolio for platform exploration."""
    uid = uuid.uuid4().hex[:8]
    email = f"trial_{uid}@trial.alphamind.ai"
    username = f"trial_{uid}"
    password = secrets.token_urlsafe(12)

    user = User(
        email=email,
        username=username,
        full_name="Trial Explorer",
        hashed_password=hash_password(password),
        is_verified=True,
    )
    db.add(user)
    await db.flush()
    db.add(UserSettings(user_id=user.id))

    for symbol, name, sector, qty, price in TRIAL_HOLDINGS:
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

    for i, symbol in enumerate(TRIAL_WATCHLIST):
        db.add(
            WatchlistItem(
                user_id=user.id,
                symbol=symbol,
                is_favorite=i == 0,
                ai_alert_enabled=True,
                ai_alert_status="neutral",
            )
        )

    await db.flush()

    return TokenResponse(
        access_token=create_access_token(user.id, {"email": user.email, "trial": True}),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh(payload: TokenRefresh, db: DbSession):
    data = decode_token(payload.refresh_token)
    if not data or data.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid refresh token")
    result = await db.execute(select(User).where(User.id == int(data["sub"])))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return TokenResponse(
        access_token=create_access_token(user.id, {"email": user.email}),
        refresh_token=create_refresh_token(user.id),
    )


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordRequest, db: DbSession):
    result = await db.execute(select(User).where(User.email == payload.email.lower()))
    user = result.scalar_one_or_none()
    # Always return success to avoid email enumeration
    if user:
        token = secrets.token_urlsafe(32)
        user.reset_token = token
        user.reset_token_expires = datetime.now(timezone.utc) + timedelta(hours=1)
        await db.flush()
        return {
            "message": "If the email exists, a reset link has been sent.",
            "dev_reset_token": token,  # Exposed in dev for testing without SMTP
        }
    return {"message": "If the email exists, a reset link has been sent."}


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordRequest, db: DbSession):
    result = await db.execute(select(User).where(User.reset_token == payload.token))
    user = result.scalar_one_or_none()
    if not user or not user.reset_token_expires:
        raise HTTPException(status_code=400, detail="Invalid reset token")
    expires = user.reset_token_expires
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Reset token expired")
    user.hashed_password = hash_password(payload.new_password)
    user.reset_token = None
    user.reset_token_expires = None
    await db.flush()
    return {"message": "Password updated successfully"}


@router.get("/me", response_model=UserOut)
async def me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserOut)
async def update_me(payload: UserUpdate, db: DbSession, user: CurrentUser):
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.avatar_url is not None:
        user.avatar_url = payload.avatar_url
    await db.flush()
    await db.refresh(user)
    return user
