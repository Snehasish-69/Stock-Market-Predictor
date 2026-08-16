"""Unit tests for technical indicators and trend labeling helpers."""

import numpy as np
import pandas as pd

from app.services.indicators import compute_indicators
from app.services.prediction import _label_trends


def _sample_ohlcv(n: int = 200) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    close = 100 * np.exp(np.cumsum(rng.normal(0.0005, 0.01, n)))
    open_ = close * (1 + rng.normal(0, 0.001, n))
    high = np.maximum(open_, close) * 1.01
    low = np.minimum(open_, close) * 0.99
    volume = rng.integers(1_000_000, 5_000_000, n)
    idx = pd.date_range("2024-01-01", periods=n, freq="B")
    return pd.DataFrame(
        {"Open": open_, "High": high, "Low": low, "Close": close, "Volume": volume},
        index=idx,
    )


def test_compute_indicators_columns():
    df = compute_indicators(_sample_ohlcv())
    for col in ["RSI", "MACD", "SMA_20", "ATR", "BB_Upper", "ADX", "StochRSI_K"]:
        assert col in df.columns


def test_label_trends_values():
    df = _sample_ohlcv()
    labels = _label_trends(df)
    assert set(labels.dropna().unique()).issubset({"bullish", "bearish", "sideways"})
