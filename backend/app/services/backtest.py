"""Strategy backtesting engine."""

from __future__ import annotations

from typing import List

import numpy as np
import pandas as pd

from app.schemas.prediction import BacktestRequest, BacktestResponse, BacktestTrade
from app.services.indicators import compute_indicators
from app.services.market_data import market_data_service


class BacktestService:
    def run(self, req: BacktestRequest) -> BacktestResponse:
        period_map = {"6mo": "6mo", "1y": "1y", "2y": "2y", "5y": "5y"}
        df = market_data_service.get_ohlcv_df(req.symbol, period=period_map.get(req.period, "1y"))
        ind = compute_indicators(df).dropna()
        strategy = req.strategy.lower()

        if strategy == "rsi":
            signals = self._rsi_signals(ind)
        elif strategy == "macd":
            signals = self._macd_signals(ind)
        elif strategy == "ema_crossover":
            signals = self._ema_signals(ind)
        elif strategy == "sma_crossover":
            signals = self._sma_signals(ind)
        else:
            signals = pd.Series(1, index=ind.index)  # buy & hold

        return self._simulate(req.symbol, strategy, ind, signals, req.initial_capital)

    def _rsi_signals(self, df: pd.DataFrame) -> pd.Series:
        sig = pd.Series(0, index=df.index)
        sig[df["RSI"] < 30] = 1
        sig[df["RSI"] > 70] = -1
        return sig.replace(0, np.nan).ffill().fillna(0)

    def _macd_signals(self, df: pd.DataFrame) -> pd.Series:
        cross_up = (df["MACD"] > df["MACD_Signal"]) & (df["MACD"].shift(1) <= df["MACD_Signal"].shift(1))
        cross_dn = (df["MACD"] < df["MACD_Signal"]) & (df["MACD"].shift(1) >= df["MACD_Signal"].shift(1))
        sig = pd.Series(0, index=df.index)
        sig[cross_up] = 1
        sig[cross_dn] = -1
        return sig.replace(0, np.nan).ffill().fillna(0)

    def _ema_signals(self, df: pd.DataFrame) -> pd.Series:
        sig = (df["EMA_12"] > df["EMA_26"]).astype(int).replace(0, -1)
        return sig

    def _sma_signals(self, df: pd.DataFrame) -> pd.Series:
        sig = (df["SMA_20"] > df["SMA_50"]).astype(int).replace(0, -1)
        return sig

    def _simulate(
        self,
        symbol: str,
        strategy: str,
        df: pd.DataFrame,
        signals: pd.Series,
        capital: float,
    ) -> BacktestResponse:
        cash = capital
        position = 0.0
        entry_price = 0.0
        equity = []
        trades: List[BacktestTrade] = []
        wins = 0
        losses = 0
        profit_sum = 0.0
        loss_sum = 0.0
        peak = capital
        max_dd = 0.0

        prev_sig = 0
        for i, (idx, row) in enumerate(df.iterrows()):
            price = float(row["Close"])
            sig = int(signals.iloc[i]) if i < len(signals) else 0

            if sig == 1 and prev_sig <= 0 and cash > 0:
                qty = cash / price
                position = qty
                entry_price = price
                cash = 0
                trades.append(
                    BacktestTrade(
                        date=idx.isoformat() if hasattr(idx, "isoformat") else str(idx),
                        side="BUY",
                        price=round(price, 4),
                        quantity=round(qty, 4),
                    )
                )
            elif sig == -1 and prev_sig >= 0 and position > 0:
                pnl = (price - entry_price) * position
                cash = position * price
                trades.append(
                    BacktestTrade(
                        date=idx.isoformat() if hasattr(idx, "isoformat") else str(idx),
                        side="SELL",
                        price=round(price, 4),
                        quantity=round(position, 4),
                        pnl=round(pnl, 2),
                    )
                )
                if pnl >= 0:
                    wins += 1
                    profit_sum += pnl
                else:
                    losses += 1
                    loss_sum += abs(pnl)
                position = 0

            prev_sig = sig
            value = cash + position * price
            peak = max(peak, value)
            dd = (peak - value) / peak if peak else 0
            max_dd = max(max_dd, dd)
            equity.append(
                {
                    "date": idx.isoformat() if hasattr(idx, "isoformat") else str(idx),
                    "equity": round(value, 2),
                }
            )

        # Close open position at end
        if position > 0:
            price = float(df["Close"].iloc[-1])
            pnl = (price - entry_price) * position
            cash = position * price
            if pnl >= 0:
                wins += 1
                profit_sum += pnl
            else:
                losses += 1
                loss_sum += abs(pnl)
            trades.append(
                BacktestTrade(
                    date=df.index[-1].isoformat() if hasattr(df.index[-1], "isoformat") else str(df.index[-1]),
                    side="SELL",
                    price=round(price, 4),
                    quantity=round(position, 4),
                    pnl=round(pnl, 2),
                )
            )
            position = 0

        final = cash
        eq_series = pd.Series([e["equity"] for e in equity])
        rets = eq_series.pct_change().dropna()
        sharpe = 0.0
        if len(rets) > 1 and rets.std() > 0:
            sharpe = float(np.sqrt(252) * rets.mean() / rets.std())

        closed = wins + losses
        win_rate = (wins / closed * 100) if closed else 0.0

        return BacktestResponse(
            symbol=symbol.upper(),
            strategy=strategy,
            win_rate=round(win_rate, 2),
            total_profit=round(profit_sum, 2),
            total_loss=round(loss_sum, 2),
            net_pnl=round(final - capital, 2),
            sharpe_ratio=round(sharpe, 3),
            max_drawdown=round(max_dd * 100, 2),
            total_trades=len(trades),
            equity_curve=equity,
            trades=trades[-50:],
        )


backtest_service = BacktestService()
