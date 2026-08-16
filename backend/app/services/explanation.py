"""AI explanation engine — LLM with deterministic rule-based fallback."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger(__name__)


class ExplanationService:
    def explain_prediction(
        self,
        symbol: str,
        trend: str,
        confidence: float,
        reasons: List[str],
        indicators: Dict[str, Any],
    ) -> str:
        prompt = self._build_prompt(symbol, trend, confidence, reasons, indicators)
        llm = self._call_llm(prompt)
        if llm:
            return llm
        return self._rule_based(symbol, trend, confidence, reasons, indicators)

    def explain_portfolio(self, summary: Dict[str, Any]) -> Dict[str, Any]:
        prompt = (
            "You are AlphaMind AI, a professional portfolio advisor. "
            f"Given this portfolio summary JSON: {summary}\n"
            "Provide concise diversification suggestions, risk reduction ideas, "
            "and rebalancing suggestions as bullet points."
        )
        llm = self._call_llm(prompt)
        # Structured deterministic advisor always available
        holdings = summary.get("holdings", [])
        sectors = summary.get("sector_allocation", [])
        risk = summary.get("risk_score", 50)
        div = summary.get("diversification_score", 50)

        diversification = []
        risk_ideas = []
        rebalance = []

        if len(holdings) < 5:
            diversification.append("Add 2–3 uncorrelated names to improve diversification")
        if div < 50:
            diversification.append("Concentration is high — cap any single position below 25%")
        top_sector = max(sectors, key=lambda s: s.get("weight", 0), default=None)
        if top_sector and top_sector.get("weight", 0) > 40:
            diversification.append(
                f"Reduce {top_sector.get('sector', 'dominant')} sector exposure below 40%"
            )
            rebalance.append(f"Trim overweight {top_sector.get('sector')} holdings and rotate into underweight sectors")

        if risk > 70:
            risk_ideas.append("Increase allocation to lower-beta / defensive names")
            risk_ideas.append("Consider adding bonds or cash buffer for downside protection")
        elif risk < 30:
            risk_ideas.append("Portfolio is conservative — selectively add growth exposure if risk tolerance allows")
        else:
            risk_ideas.append("Risk profile is balanced; maintain position sizing discipline")

        for h in sorted(holdings, key=lambda x: x.get("weight") or 0, reverse=True)[:3]:
            w = h.get("weight") or 0
            if w > 25:
                rebalance.append(f"Rebalance {h.get('symbol')}: currently ~{w:.1f}% of portfolio")

        if not rebalance:
            rebalance.append("No urgent rebalance needed — monitor quarterly")

        expected_vol = min(45.0, max(8.0, risk * 0.35 + (100 - div) * 0.1))
        assessment = (
            llm
            or f"Portfolio risk score is {risk:.0f}/100 with diversification {div:.0f}/100. "
            f"Overall stance is {'aggressive' if risk > 65 else 'balanced' if risk > 40 else 'conservative'}."
        )

        return {
            "diversification_suggestions": diversification or ["Maintain current breadth across holdings"],
            "risk_reduction_ideas": risk_ideas,
            "rebalancing_suggestions": rebalance,
            "sector_concentration": sectors,
            "expected_volatility": round(expected_vol, 2),
            "overall_assessment": assessment,
        }

    def chat_reply(
        self,
        message: str,
        context: Optional[Dict[str, Any]] = None,
        history: Optional[List[Dict[str, str]]] = None,
    ) -> str:
        ctx = context or {}
        system = (
            "You are AlphaMind AI, an expert stock intelligence assistant embedded in a fintech platform. "
            "Answer clearly for retail investors using the provided market context when available. "
            "Cover stocks, technical indicators (RSI, MACD, EMA), portfolio risk, and platform features. "
            "Never guarantee returns or give personalized financial advice — frame analysis as educational. "
            "Keep responses concise (2–4 short paragraphs) unless the user asks for detail."
        )
        if ctx:
            system += f"\n\nLive market context: {ctx}"

        messages: List[Dict[str, str]] = [{"role": "system", "content": system}]
        for item in (history or [])[-8:]:
            role = item.get("role", "user")
            if role in ("user", "assistant"):
                messages.append({"role": role, "content": item.get("content", "")})
        messages.append({"role": "user", "content": message})

        llm = self._call_llm_messages(messages)
        if llm:
            return llm
        return self._chat_fallback(message, ctx)

    def _call_llm_messages(self, messages: List[Dict[str, str]]) -> Optional[str]:
        if not settings.LLM_API_KEY:
            return None
        try:
            with httpx.Client(timeout=45.0) as client:
                resp = client.post(
                    f"{settings.LLM_BASE_URL.rstrip('/')}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {settings.LLM_API_KEY}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": settings.LLM_MODEL,
                        "messages": messages,
                        "temperature": 0.5,
                        "max_tokens": 800,
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return data["choices"][0]["message"]["content"].strip()
                logger.warning("LLM API error %s: %s", resp.status_code, resp.text[:200])
        except Exception as exc:
            logger.warning("LLM call failed: %s", exc)
        return None

    def _call_llm(self, prompt: str) -> Optional[str]:
        return self._call_llm_messages(
            [
                {"role": "system", "content": "You are AlphaMind AI, a professional fintech analyst."},
                {"role": "user", "content": prompt},
            ]
        )

    def _build_prompt(self, symbol, trend, confidence, reasons, indicators) -> str:
        return (
            f"Explain why {symbol} is predicted {trend} with {confidence}% confidence.\n"
            f"Key reasons: {reasons}\nIndicators: {indicators}\n"
            "Write 2–4 short paragraphs suitable for a fintech dashboard."
        )

    def _rule_based(self, symbol, trend, confidence, reasons, indicators) -> str:
        bullet = "\n".join(f"• {r}" for r in reasons)
        return (
            f"{symbol} is likely **{trend}** with {confidence:.1f}% model confidence.\n\n"
            f"Stock is likely {trend} because:\n{bullet}\n\n"
            f"Key readings — RSI: {indicators.get('rsi', 'n/a')}, "
            f"MACD hist: {indicators.get('macd_hist', 'n/a')}, "
            f"Volume ratio: {indicators.get('volume_ratio', 'n/a')}. "
            f"This explanation combines ensemble ML signals with classical technical analysis. "
            f"Always validate with your own risk tolerance before trading."
        )

    def _chat_fallback(self, message: str, ctx: Dict[str, Any]) -> str:
        lower = message.lower()
        sym = ctx.get("symbol")
        price = ctx.get("price")
        trend = ctx.get("trend")
        sentiment = ctx.get("sentiment")

        if sym and price:
            header = (
                f"**{sym}** is trading around ${price:.2f}"
                + (f" ({ctx.get('change_percent', 0):+.2f}% today)" if ctx.get("change_percent") is not None else "")
                + ".\n\n"
            )
        else:
            header = ""

        if any(w in lower for w in ["hello", "hi", "hey", "help"]):
            return (
                header
                + "Welcome to AlphaMind AI! I can help you with:\n"
                "• Stock analysis & trend predictions\n"
                "• Technical indicators (RSI, MACD, EMA)\n"
                "• Portfolio and risk questions\n"
                "• Navigating the platform\n\n"
                "Try asking: *What's the outlook for AAPL?* or *How do I use AI Predict?*"
            )
        if any(w in lower for w in ["dashboard", "how to use", "navigate", "platform", "feature"]):
            return (
                "Here's how to explore AlphaMind AI:\n"
                "1. **Dashboard** — live market chart & portfolio overview\n"
                "2. **Stocks** — search any ticker for quotes & charts\n"
                "3. **AI Predict** — bullish/bearish forecasts with explanations\n"
                "4. **Technical** — RSI, MACD, Bollinger Bands & more\n"
                "5. **Sentiment** — news mood analysis\n"
                "6. **Portfolio** — track holdings & get AI advisor tips\n"
                "Use the **AI Help** button anytime for assistance."
            )
        if "rsi" in lower:
            extra = f" For {sym}, RSI is {ctx.get('rsi', 'n/a')}." if sym and ctx.get("rsi") else ""
            return (
                header
                + "RSI (Relative Strength Index) measures momentum on a 0–100 scale. "
                "Above 70 = potentially overbought; below 30 = potentially oversold."
                + extra
            )
        if "macd" in lower:
            return (
                header
                + "MACD compares 12- and 26-period EMAs. A bullish crossover (MACD above signal line) "
                "suggests upward momentum. Check the **Technical** page for full MACD charts."
            )
        if any(w in lower for w in ["predict", "forecast", "outlook", "trend"]) and sym:
            return (
                header
                + f"AI ensemble models suggest a **{trend or 'neutral'}** outlook for {sym}"
                + (f" with {ctx.get('confidence', 0):.0f}% confidence." if ctx.get("confidence") else ".")
                + f" News sentiment is **{sentiment or 'mixed'}**. "
                "Open **AI Predict** for the full breakdown with feature importance."
            )
        if any(w in lower for w in ["buy", "sell", "should i", "invest"]):
            s = sym or "any stock"
            return (
                header
                + f"I can't give personalized financial advice. For {s}, review:\n"
                "1. AI trend + confidence score\n"
                "2. RSI/MACD confluence on Technical page\n"
                "3. News sentiment\n"
                "4. Your portfolio concentration risk"
            )
        if any(w in lower for w in ["falling", "drop", "down", "crash", "why"]):
            s = sym or "the market"
            return (
                header
                + f"Declines in {s} often involve negative MACD momentum, bearish sentiment, "
                "or breaking key support levels. Check **Sentiment** and **Technical** tabs for details."
            )
        if any(w in lower for w in ["portfolio", "holding", "diversif"]):
            return (
                "Go to **Portfolio** to see holdings, P&L, allocation charts, and the AI advisor. "
                "It suggests diversification improvements and rebalancing ideas based on your positions."
            )
        if sym:
            return (
                header
                + f"For **{sym}**: trend is **{trend or 'neutral'}**, sentiment **{sentiment or 'neutral'}**. "
                "Ask me about RSI, MACD, predictions, or portfolio risk for deeper analysis."
            )
        return (
            "I'm AlphaMind AI — your stock intelligence assistant. Ask about:\n"
            "• A ticker (e.g. *Tell me about NVDA*)\n"
            "• Indicators (*What is RSI?*)\n"
            "• Platform features (*How does AI Predict work?*)\n"
            "• Portfolio & risk questions"
        )


explanation_service = ExplanationService()
