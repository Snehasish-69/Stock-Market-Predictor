"""Train and compare LSTM / XGBoost / RF / LightGBM trend classifiers."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "sample_ohlcv.csv"
MODELS = ROOT / "models"
MODELS.mkdir(parents=True, exist_ok=True)


def indicators(df: pd.DataFrame) -> pd.DataFrame:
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
    out["SMA_20"] = c.rolling(20).mean()
    out["SMA_50"] = c.rolling(50).mean()
    out["Return_1d"] = c.pct_change()
    out["Volatility_20"] = out["Return_1d"].rolling(20).std()
    out["Volume_Ratio"] = out["Volume"] / out["Volume"].rolling(20).mean()
    future = c.shift(-5) / c - 1
    label = pd.Series("sideways", index=out.index)
    label[future > 0.02] = "bullish"
    label[future < -0.02] = "bearish"
    out["trend"] = label
    return out


FEATURE_COLS = ["RSI", "MACD", "SMA_20", "SMA_50", "Return_1d", "Volatility_20", "Volume_Ratio"]


def train() -> dict:
    if not DATA.exists():
        from generate_sample_data import main as gen

        gen()
        # generate script lives in data/; adjust import path
    # Prefer loading CSV; generate if missing
    if not DATA.exists():
        import subprocess
        import sys

        subprocess.check_call([sys.executable, str(ROOT / "data" / "generate_sample_data.py")])

    raw = pd.read_csv(DATA, parse_dates=["Date"])
    metrics = {}
    for symbol, group in raw.groupby("Symbol"):
        feat = indicators(group.sort_values("Date")).dropna()
        X = feat[FEATURE_COLS]
        y = feat["trend"]
        Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

        models = {
            "random_forest": RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42),
        }
        try:
            from xgboost import XGBClassifier

            le = LabelEncoder()
            ytr_e = le.fit_transform(ytr)
            xgb = XGBClassifier(n_estimators=80, max_depth=4, learning_rate=0.1, verbosity=0)
            xgb.fit(Xtr, ytr_e)
            pred = le.inverse_transform(xgb.predict(Xte))
            metrics[f"{symbol}_xgboost"] = _score(yte, pred)
        except Exception as e:
            metrics[f"{symbol}_xgboost"] = {"error": str(e)}

        try:
            from lightgbm import LGBMClassifier

            lgbm = LGBMClassifier(n_estimators=80, verbosity=-1, random_state=42)
            models["lightgbm"] = lgbm
        except Exception:
            pass

        for name, clf in models.items():
            clf.fit(Xtr, ytr)
            pred = clf.predict(Xte)
            metrics[f"{symbol}_{name}"] = _score(yte, pred)

    out_path = MODELS / "training_metrics.json"
    out_path.write_text(json.dumps(metrics, indent=2))
    print(json.dumps(metrics, indent=2))
    print(f"Saved metrics -> {out_path}")
    return metrics


def _score(y_true, y_pred) -> dict:
    return {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision": round(float(precision_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, average="weighted", zero_division=0)), 4),
    }


if __name__ == "__main__":
    train()
