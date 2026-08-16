"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PriceChart } from "@/components/charts/PriceChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { StockHistory, StockQuote } from "@/types";
import { cn, formatCurrency, formatPercent, getChangeColor } from "@/lib/utils";

const INDICES = [
  { symbol: "SPY", label: "S&P 500" },
  { symbol: "QQQ", label: "NASDAQ" },
  { symbol: "DIA", label: "Dow Jones" },
  { symbol: "IWM", label: "Russell 2000" },
];

export function LiveMarketChart() {
  const [activeSymbol, setActiveSymbol] = useState("SPY");

  const { data: quote, isLoading: quoteLoading } = useQuery({
    queryKey: ["live-quote", activeSymbol],
    queryFn: () => apiFetch<StockQuote>(`/stocks/${activeSymbol}`),
    refetchInterval: 15_000,
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["live-history", activeSymbol],
    queryFn: () => apiFetch<StockHistory>(`/stocks/${activeSymbol}/history?timeframe=1D`),
    refetchInterval: 30_000,
  });

  const change = quote?.change_percent ?? 0;
  const isPositive = change >= 0;

  return (
    <Card hover className="overflow-hidden">
      <CardHeader className="flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald/10">
            <Activity className="h-5 w-5 text-emerald" />
          </div>
          <div>
            <CardTitle>Live Market Performance</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald" />
              </span>
              Updates every 15s
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {INDICES.map((idx) => (
            <button
              key={idx.symbol}
              onClick={() => setActiveSymbol(idx.symbol)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                activeSymbol === idx.symbol
                  ? "bg-emerald/20 text-emerald border border-emerald/30"
                  : "bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              {idx.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        {quoteLoading ? (
          <div className="flex items-center gap-4 mb-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-6 w-20" />
          </div>
        ) : quote ? (
          <div className="flex flex-wrap items-end gap-4 mb-6">
            <div>
              <p className="text-sm text-muted-foreground">{quote.company_name || activeSymbol}</p>
              <p className="font-display text-3xl font-bold tracking-tight">
                {formatCurrency(quote.current_price)}
              </p>
            </div>
            <div className={cn("flex items-center gap-1.5 text-sm font-medium", getChangeColor(change))}>
              {isPositive ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              {formatPercent(change)}
              <Badge variant={isPositive ? "success" : "danger"} className="ml-1">
                {activeSymbol}
              </Badge>
            </div>
          </div>
        ) : null}

        {historyLoading ? (
          <Skeleton className="h-[280px] w-full rounded-xl" />
        ) : history?.bars?.length ? (
          <div className="rounded-xl bg-muted/10 p-2 border border-border/50">
            <PriceChart data={history.bars} height={280} />
          </div>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-muted-foreground text-sm">
            Market data unavailable. Retrying shortly...
          </div>
        )}
      </CardContent>
    </Card>
  );
}
