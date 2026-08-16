"""Technical indicator calculations for AlphaMind AI."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd

from app.schemas.prediction import IndicatorResponse
from app.services.market_data import market_data_service


def _ema(series: pd.Series, span: int) -> pd.Series:
    return series.ewm(span=span, adjust=False).mean()


def _sma(series: pd.Series, window: int) -> pd.Series:
    return series.rolling(window).mean()


def compute_indicators(df: pd.DataFrame) -> pd.DataFrame:
    """Attach a full suite of technical indicators to OHLCV dataframe."""
    out = df.copy()
    close = out["Close"]
    high = out["High"]
    low = out["Low"]
    volume = out["Volume"]

    # RSI
    delta = close.diff()
    gain = delta.clip(lower=0).rolling(14).mean()
    loss = (-delta.clip(upper=0)).rolling(14).mean()
    rs = gain / loss.replace(0, np.nan)
    out["RSI"] = 100 - (100 / (1 + rs))

    # MACD
    ema12 = _ema(close, 12)
    ema26 = _ema(close, 26)
    out["MACD"] = ema12 - ema26
    out["MACD_Signal"] = _ema(out["MACD"], 9)
    out["MACD_Hist"] = out["MACD"] - out["MACD_Signal"]

    # Moving averages
    out["EMA_12"] = ema12
    out["EMA_26"] = ema26
    out["SMA_20"] = _sma(close, 20)
    out["SMA_50"] = _sma(close, 50)
    out["SMA_200"] = _sma(close, 200)

    # VWAP (rolling approximation for daily bars)
    typical = (high + low + close) / 3
    out["VWAP"] = (typical * volume).cumsum() / volume.cumsum()

    # ATR
    prev_close = close.shift(1)
    tr = pd.concat(
        [(high - low), (high - prev_close).abs(), (low - prev_close).abs()],
        axis=1,
    ).max(axis=1)
    out["ATR"] = tr.rolling(14).mean()

    # Bollinger Bands
    mid = _sma(close, 20)
    std = close.rolling(20).std()
    out["BB_Mid"] = mid
    out["BB_Upper"] = mid + 2 * std
    out["BB_Lower"] = mid - 2 * std

    # ADX
    plus_dm = high.diff().clip(lower=0)
    minus_dm = (-low.diff()).clip(lower=0)
    plus_dm[plus_dm < minus_dm] = 0
    minus_dm[minus_dm < plus_dm] = 0
    atr14 = tr.rolling(14).mean()
    plus_di = 100 * (plus_dm.rolling(14).mean() / atr14)
    minus_di = 100 * (minus_dm.rolling(14).mean() / atr14)
    dx = (100 * (plus_di - minus_di).abs() / (plus_di + minus_di).replace(0, np.nan))
    out["ADX"] = dx.rolling(14).mean()
    out["PLUS_DI"] = plus_di
    out["MINUS_DI"] = minus_di

    # Stochastic RSI
    rsi = out["RSI"]
    rsi_min = rsi.rolling(14).min()
    rsi_max = rsi.rolling(14).max()
    stoch = (rsi - rsi_min) / (rsi_max - rsi_min).replace(0, np.nan)
    out["StochRSI_K"] = stoch.rolling(3).mean() * 100
    out["StochRSI_D"] = out["StochRSI_K"].rolling(3).mean()

    # Support / Resistance (rolling)
    out["Support"] = low.rolling(20).min()
    out["Resistance"] = high.rolling(20).max()

    # Returns & volatility features for ML
    out["Return_1d"] = close.pct_change()
    out["Return_5d"] = close.pct_change(5)
    out["Volatility_20"] = out["Return_1d"].rolling(20).std() * np.sqrt(252)
    out["Volume_SMA_20"] = volume.rolling(20).mean()
    out["Volume_Ratio"] = volume / out["Volume_SMA_20"]

    return out


class IndicatorService:
    def get_indicators(self, symbol: str, timeframe: str = "3M") -> IndicatorResponse:
        df = market_data_service.get_ohlcv_df(symbol, period="2y")
        ind = compute_indicators(df).dropna()
        if ind.empty:
            ind = compute_indicators(df).ffill().dropna()

        last = ind.iloc[-1]
        sma50 = float(last["SMA_50"]) if not pd.isna(last.get("SMA_50")) else None
        sma200 = float(last["SMA_200"]) if not pd.isna(last.get("SMA_200")) else None
        crossover = None
        if sma50 and sma200:
            crossover = "golden_cross" if sma50 > sma200 else "death_cross"

        # Series for charts (last 90 points)
        tail = ind.tail(90)

        def series(col: str) -> List[Any]:
            if col not in tail.columns:
                return []
            return [
                {"time": idx.isoformat() if hasattr(idx, "isoformat") else str(idx), "value": round(float(v), 4)}
                for idx, v in tail[col].items()
                if not pd.isna(v)
            ]

        return IndicatorResponse(
            symbol=symbol.upper(),
            timeframe=timeframe,
            rsi=round(float(last["RSI"]), 2) if not pd.isna(last["RSI"]) else None,
            macd={
                "macd": round(float(last["MACD"]), 4),
                "signal": round(float(last["MACD_Signal"]), 4),
                "histogram": round(float(last["MACD_Hist"]), 4),
            },
            ema_12=round(float(last["EMA_12"]), 4),
            ema_26=round(float(last["EMA_26"]), 4),
            sma_20=round(float(last["SMA_20"]), 4),
            sma_50=round(float(last["SMA_50"]), 4) if not pd.isna(last.get("SMA_50", np.nan)) else None,
            sma_200=round(float(last["SMA_200"]), 4) if not pd.isna(last.get("SMA_200", np.nan)) else None,
            vwap=round(float(last["VWAP"]), 4),
            atr=round(float(last["ATR"]), 4),
            bollinger={
                "upper": round(float(last["BB_Upper"]), 4),
                "mid": round(float(last["BB_Mid"]), 4),
                "lower": round(float(last["BB_Lower"]), 4),
            },
            adx=round(float(last["ADX"]), 2) if not pd.isna(last.get("ADX", np.nan)) else None,
            stochastic_rsi={
                "k": round(float(last["StochRSI_K"]), 2) if not pd.isna(last.get("StochRSI_K", np.nan)) else None,
                "d": round(float(last["StochRSI_D"]), 2) if not pd.isna(last.get("StochRSI_D", np.nan)) else None,
            },
            support=round(float(last["Support"]), 4),
            resistance=round(float(last["Resistance"]), 4),
            ma_crossover=crossover,
            series={
                "rsi": series("RSI"),
                "macd": series("MACD"),
                "macd_signal": series("MACD_Signal"),
                "sma_20": series("SMA_20"),
                "sma_50": series("SMA_50"),
                "bb_upper": series("BB_Upper"),
                "bb_lower": series("BB_Lower"),
                "close": series("Close"),
            },
        )

    def feature_frame(self, symbol: str) -> pd.DataFrame:
        df = market_data_service.get_ohlcv_df(symbol, period="2y")
        return compute_indicators(df)


indicator_service = IndicatorService()
