"""AI chat assistant with lightweight RAG over indicators / sentiment."""

from __future__ import annotations

import uuid
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.chat import ChatMessage
from app.schemas.common import ChatResponse
from app.services.explanation import explanation_service
from app.services.indicators import indicator_service
from app.services.market_data import market_data_service
from app.services.prediction import prediction_service
from app.services.sentiment import sentiment_service


class ChatService:
    async def chat(
        self,
        db: AsyncSession,
        user_id: int,
        message: str,
        session_id: Optional[str] = None,
        context_symbol: Optional[str] = None,
    ) -> ChatResponse:
        session_id = session_id or str(uuid.uuid4())
        symbol = context_symbol
        # Extract ticker-like tokens
        if not symbol:
            for token in message.upper().replace("?", " ").replace(",", " ").split():
                if token.isalpha() and 1 < len(token) <= 5:
                    # Heuristic: known-looking symbols
                    if token in {"AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "META", "TSLA", "AMD", "NFLX", "JPM"}:
                        symbol = token
                        break

        context = {"symbol": symbol}
        sources: List[str] = []

        # Load recent conversation for multi-turn LLM context
        history: List[dict] = []
        if session_id:
            prior = await self.history(db, user_id, session_id=session_id, limit=10)
            history = [{"role": m.role, "content": m.content} for m in prior]

        if symbol:
            try:
                quote = market_data_service.get_quote(symbol)
                ind = indicator_service.get_indicators(symbol)
                pred = prediction_service.predict(symbol, include_explanation=False)
                sent = sentiment_service.analyze(symbol)
                context.update(
                    {
                        "price": quote.current_price,
                        "change_percent": quote.change_percent,
                        "rsi": ind.rsi,
                        "macd": ind.macd,
                        "trend": pred.trend,
                        "confidence": pred.confidence,
                        "sentiment": sent.overall_label,
                        "sentiment_score": sent.overall_score,
                    }
                )
                sources = [
                    f"Quote:{symbol}",
                    f"Indicators:{symbol}",
                    f"Prediction:{pred.trend}",
                    f"Sentiment:{sent.overall_label}",
                ]
            except Exception:
                pass

        reply = explanation_service.chat_reply(message, context, history=history)

        db.add(
            ChatMessage(
                user_id=user_id,
                session_id=session_id,
                role="user",
                content=message,
                context_symbol=symbol,
            )
        )
        db.add(
            ChatMessage(
                user_id=user_id,
                session_id=session_id,
                role="assistant",
                content=reply,
                context_symbol=symbol,
            )
        )
        await db.flush()
        return ChatResponse(session_id=session_id, reply=reply, sources=sources)

    async def history(
        self, db: AsyncSession, user_id: int, session_id: Optional[str] = None, limit: int = 50
    ) -> List[ChatMessage]:
        q = select(ChatMessage).where(ChatMessage.user_id == user_id)
        if session_id:
            q = q.where(ChatMessage.session_id == session_id)
        q = q.order_by(ChatMessage.created_at.desc()).limit(limit)
        result = await db.execute(q)
        return list(reversed(result.scalars().all()))


chat_service = ChatService()
