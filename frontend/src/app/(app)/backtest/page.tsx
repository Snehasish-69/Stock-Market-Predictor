"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { FlaskConical } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { EquityChart } from "@/components/charts/EquityChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { BacktestRequest, BacktestResponse } from "@/types";
import { cn, formatCurrency, getChangeColor } from "@/lib/utils";

const STRATEGIES = [
  { id: "rsi", label: "RSI Strategy" },
  { id: "macd", label: "MACD Strategy" },
  { id: "ema_crossover", label: "EMA Crossover" },
  { id: "sma_crossover", label: "SMA Crossover" },
  { id: "buy_hold", label: "Buy & Hold" },
];

const PERIODS = ["3m", "6m", "1y", "2y"];

export default function BacktestPage() {
  const [form, setForm] = useState<BacktestRequest>({
    symbol: "AAPL",
    strategy: "rsi",
    period: "1y",
    initial_capital: 10000,
  });

  const mutation = useMutation({
    mutationFn: (payload: BacktestRequest) =>
      apiFetch<BacktestResponse>("/backtest", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
  });

  const result = mutation.data;

  const metrics = result
    ? [
        { label: "Net P&L", value: formatCurrency(result.net_pnl), change: result.net_pnl },
        { label: "Win Rate", value: `${result.win_rate.toFixed(1)}%` },
        { label: "Sharpe Ratio", value: result.sharpe_ratio.toFixed(2) },
        { label: "Max Drawdown", value: `${result.max_drawdown.toFixed(2)}%` },
        { label: "Total Trades", value: String(result.total_trades) },
        { label: "Total Profit", value: formatCurrency(result.total_profit) },
        { label: "Total Loss", value: formatCurrency(result.total_loss) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Strategy Backtest</h1>
        <p className="text-muted-foreground mt-1">Test trading strategies on historical data</p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Input
              label="Symbol"
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value.toUpperCase() })}
            />
            <div>
              <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                Strategy
              </label>
              <select
                value={form.strategy}
                onChange={(e) => setForm({ ...form, strategy: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
              >
                {STRATEGIES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                Period
              </label>
              <select
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
              >
                {PERIODS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <Input
              label="Initial Capital"
              type="number"
              value={form.initial_capital}
              onChange={(e) =>
                setForm({ ...form, initial_capital: parseFloat(e.target.value) })
              }
            />
            <div className="flex items-end">
              <Button
                onClick={() => mutation.mutate(form)}
                loading={mutation.isPending}
                className="w-full"
              >
                <FlaskConical className="h-4 w-4" />
                Run Backtest
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {mutation.isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Backtest failed. Please try again.
        </div>
      )}

      {mutation.isPending && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-[280px] w-full rounded-2xl" />
        </div>
      )}

      {result && (
        <>
          <div className="flex items-center gap-3">
            <Badge variant="info">{result.symbol}</Badge>
            <Badge variant="outline">{result.strategy}</Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {metrics.map((m) => (
              <Card key={m.label}>
                <CardContent className="pt-6">
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p
                    className={cn(
                      "font-display text-xl font-bold mt-1",
                      m.change !== undefined && getChangeColor(m.change)
                    )}
                  >
                    {m.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Equity Curve</CardTitle>
            </CardHeader>
            <CardContent>
              <EquityChart data={result.equity_curve} height={300} />
            </CardContent>
          </Card>

          {result.trades.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Trades</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-muted-foreground border-b border-border">
                        <th className="pb-3 text-left">Date</th>
                        <th className="pb-3 text-left">Side</th>
                        <th className="pb-3 text-right">Price</th>
                        <th className="pb-3 text-right">Qty</th>
                        <th className="pb-3 text-right">P&L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.trades.slice(-10).map((trade, i) => (
                        <tr key={i} className="border-b border-border/50">
                          <td className="py-3">{trade.date}</td>
                          <td className="py-3">
                            <Badge
                              variant={
                                trade.side.toLowerCase() === "buy" ? "success" : "danger"
                              }
                            >
                              {trade.side}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            {formatCurrency(trade.price)}
                          </td>
                          <td className="py-3 text-right">{trade.quantity}</td>
                          <td
                            className={cn(
                              "py-3 text-right font-medium",
                              trade.pnl !== undefined && trade.pnl !== null
                                ? getChangeColor(trade.pnl)
                                : ""
                            )}
                          >
                            {trade.pnl !== undefined && trade.pnl !== null
                              ? formatCurrency(trade.pnl)
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
