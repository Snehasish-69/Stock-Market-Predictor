"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { TechnicalCharts } from "@/components/charts/TechnicalCharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { IndicatorResponse } from "@/types";

const TIMEFRAMES = ["1M", "3M", "6M", "1Y"];

export default function TechnicalPage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="h-40 w-full" /></div>}>
      <TechnicalPageInner />
    </Suspense>
  );
}

function TechnicalPageInner() {
  const searchParams = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get("symbol") || "AAPL");
  const [timeframe, setTimeframe] = useState("3M");
  const [inputSymbol, setInputSymbol] = useState(symbol);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["indicators", symbol, timeframe],
    queryFn: () => apiFetch<IndicatorResponse>(`/indicators/${symbol}?timeframe=${timeframe}`),
  });

  const handleLoad = () => {
    setSymbol(inputSymbol.toUpperCase());
  };

  const indicators = [
    {
      label: "RSI (14)",
      value: data?.rsi,
      signal: data?.rsi
        ? data.rsi > 70
          ? "Overbought"
          : data.rsi < 30
            ? "Oversold"
            : "Neutral"
        : null,
      series: data?.series?.rsi as unknown[] | undefined,
      color: "#10B981",
    },
    {
      label: "MACD",
      value: data?.macd?.macd,
      signal: data?.macd
        ? data.macd.macd > data.macd.signal
          ? "Bullish"
          : "Bearish"
        : null,
      series: data?.series?.macd as unknown[] | undefined,
      color: "#22D3EE",
    },
    {
      label: "ADX",
      value: data?.adx,
      signal: data?.adx
        ? data.adx > 25
          ? "Strong Trend"
          : "Weak Trend"
        : null,
      series: undefined,
      color: "#34D399",
    },
    {
      label: "SMA 20",
      value: data?.sma_20,
      series: data?.series?.sma_20 as unknown[] | undefined,
      color: "#67E8F9",
    },
    {
      label: "SMA 50",
      value: data?.sma_50,
      series: data?.series?.sma_50 as unknown[] | undefined,
      color: "#6EE7B7",
    },
    {
      label: "SMA 200",
      value: data?.sma_200,
      series: data?.series?.sma_200 as unknown[] | undefined,
      color: "#A5F3FC",
    },
    {
      label: "EMA 12",
      value: data?.ema_12,
      series: undefined,
      color: "#10B981",
    },
    {
      label: "EMA 26",
      value: data?.ema_26,
      series: undefined,
      color: "#22D3EE",
    },
    {
      label: "VWAP",
      value: data?.vwap,
      series: undefined,
      color: "#34D399",
    },
    {
      label: "ATR",
      value: data?.atr,
      series: undefined,
      color: "#FBBF24",
    },
    {
      label: "Support",
      value: data?.support,
      series: undefined,
      color: "#10B981",
    },
    {
      label: "Resistance",
      value: data?.resistance,
      series: undefined,
      color: "#F87171",
    },
  ];

  const getSignalVariant = (signal: string | null) => {
    if (!signal) return "default";
    if (signal.includes("Bull") || signal.includes("Oversold")) return "success";
    if (signal.includes("Bear") || signal.includes("Overbought")) return "danger";
    return "info";
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Technical Analysis</h1>
        <p className="text-muted-foreground mt-1">RSI, MACD, Bollinger Bands & more</p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                label="Symbol"
                value={inputSymbol}
                onChange={(e) => setInputSymbol(e.target.value.toUpperCase())}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                Timeframe
              </label>
              <div className="flex gap-2">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      timeframe === tf
                        ? "bg-emerald/20 text-emerald border border-emerald/30"
                        : "bg-muted/30 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-end">
              <Button onClick={handleLoad}>
                <Activity className="h-4 w-4" />
                Analyze
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to load indicators.
        </div>
      )}

      {data?.ma_crossover && (
        <Card className="glow-cyan">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-cyan" />
              <span className="font-medium">MA Crossover Signal:</span>
              <Badge variant={getSignalVariant(data.ma_crossover)}>
                {data.ma_crossover}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {data?.bollinger && (
        <Card>
          <CardHeader>
            <CardTitle>Bollinger Bands</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[var(--surface-muted)] text-center">
                <p className="text-xs text-muted-foreground">Upper</p>
                <p className="font-semibold text-lg mt-1">
                  {data.bollinger.upper?.toFixed(2)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-emerald/10 text-center border border-emerald/20">
                <p className="text-xs text-muted-foreground">Middle</p>
                <p className="font-semibold text-lg mt-1 text-emerald">
                  {(data.bollinger.mid ?? data.bollinger.middle)?.toFixed(2)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[var(--surface-muted)] text-center">
                <p className="text-xs text-muted-foreground">Lower</p>
                <p className="font-semibold text-lg mt-1">
                  {data.bollinger.lower?.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <TechnicalCharts
        series={data?.series}
        symbol={symbol}
        loading={isLoading}
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))
          : indicators.map((ind) => (
              <Card key={ind.label} hover>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-sm text-muted-foreground">{ind.label}</p>
                    {ind.signal && (
                      <Badge variant={getSignalVariant(ind.signal)}>{ind.signal}</Badge>
                    )}
                  </div>
                  <p className="font-display text-2xl font-bold">
                    {ind.value !== undefined && ind.value !== null
                      ? ind.value.toFixed(2)
                      : "—"}
                  </p>
                </CardContent>
              </Card>
            ))}
      </div>
    </div>
  );
}
