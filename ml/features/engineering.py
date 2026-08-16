"""Feature engineering utilities shared by training scripts."""

from __future__ import annotations

import numpy as np
import pandas as pd

FEATURE_COLS = [
    "RSI",
    "MACD",
    "MACD_Hist",
    "SMA_20",
    "SMA_50",
    "ATR",
    "ADX",
    "Volume_Ratio",
    "Return_1d",
    "Return_5d",
    "Volatility_20",
]


def add_features(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    c = out["Close"]
    delta = c.diff()
    gain = delta.clip(lower=0).rolling(14).mean()
    loss = (-delta.clip(upper=0)).rolling(14).mean()
    rs = gain / loss.replace(0, np.nan)
    out["RSI"] = 100 - (100 / (1 + rs))
    ema12 = c.ewm(span=12).mean()
    ema26 = c.ewm(span=26).mean()
    out["MACD"] = ema12 - ema26
    out["MACD_Hist"] = out["MACD"] - out["MACD"].ewm(span=9).mean()
    out["SMA_20"] = c.rolling(20).mean()
    out["SMA_50"] = c.rolling(50).mean()
    tr = pd.concat(
        [
            out["High"] - out["Low"],
            (out["High"] - c.shift(1)).abs(),
            (out["Low"] - c.shift(1)).abs(),
        ],
        axis=1,
    ).max(axis=1)
    out["ATR"] = tr.rolling(14).mean()
    out["ADX"] = out["ATR"]  # lightweight proxy in offline trainer
    out["Return_1d"] = c.pct_change()
    out["Return_5d"] = c.pct_change(5)
    out["Volatility_20"] = out["Return_1d"].rolling(20).std() * np.sqrt(252)
    out["Volume_Ratio"] = out["Volume"] / out["Volume"].rolling(20).mean()
    return out


def label_trend(df: pd.DataFrame, horizon: int = 5, threshold: float = 0.02) -> pd.Series:
    future = df["Close"].shift(-horizon) / df["Close"] - 1
    labels = pd.Series("sideways", index=df.index)
    labels[future > threshold] = "bullish"
    labels[future < -threshold] = "bearish"
    return labels
