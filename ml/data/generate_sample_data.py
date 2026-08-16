"""Generate sample OHLCV dataset for offline ML training demos."""

from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd

OUT = Path(__file__).resolve().parents[1] / "data"
OUT.mkdir(parents=True, exist_ok=True)

SYMBOLS = ["AAPL", "MSFT", "GOOGL", "AMZN", "NVDA", "TSLA", "META", "JPM"]


def generate(symbol: str, days: int = 756) -> pd.DataFrame:
    seed = sum(ord(c) for c in symbol) % 10_000
    rng = np.random.default_rng(seed)
    dates = pd.bdate_range(end=pd.Timestamp.today().normalize(), periods=days)
    mu = 0.00045 + (seed % 7) * 0.00005
    sigma = 0.012 + (seed % 5) * 0.001
    rets = rng.normal(mu, sigma, days)
    close = 80 + (seed % 50) + np.cumprod(1 + rets).cumsum() * 0.3
    close = 50 * np.exp(np.cumsum(rets))
    open_ = close * (1 + rng.normal(0, 0.002, days))
    high = np.maximum(open_, close) * (1 + rng.uniform(0.001, 0.012, days))
    low = np.minimum(open_, close) * (1 - rng.uniform(0.001, 0.012, days))
    volume = rng.integers(2_000_000, 40_000_000, days)
    return pd.DataFrame(
        {
            "Date": dates,
            "Open": np.round(open_, 4),
            "High": np.round(high, 4),
            "Low": np.round(low, 4),
            "Close": np.round(close, 4),
            "Volume": volume,
            "Symbol": symbol,
        }
    )


def main() -> None:
    frames = [generate(s) for s in SYMBOLS]
    combined = pd.concat(frames, ignore_index=True)
    path = OUT / "sample_ohlcv.csv"
    combined.to_csv(path, index=False)
    print(f"Wrote {path} ({len(combined)} rows)")
    for sym in SYMBOLS:
        generate(sym).to_csv(OUT / f"{sym}_ohlcv.csv", index=False)
    print(f"Wrote per-symbol CSVs to {OUT}")


if __name__ == "__main__":
    main()
