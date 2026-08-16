"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Brain, Eye } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PriceChart } from "@/components/charts/PriceChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { StockHistory, StockQuote } from "@/types";
import { cn, formatCurrency, formatNumber, getChangeColor } from "@/lib/utils";

export default function StockDetailPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = use(params);

  const { data: quote, isLoading: quoteLoading } = useQuery({
    queryKey: ["stock-quote", symbol],
    queryFn: () => apiFetch<StockQuote>(`/stocks/${symbol}`),
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["stock-history", symbol],
    queryFn: () => apiFetch<StockHistory>(`/stocks/${symbol}/history?timeframe=6M`),
  });

  const stats = [
    { label: "Open", value: quote?.open, fmt: "currency" },
    { label: "High", value: quote?.high, fmt: "currency" },
    { label: "Low", value: quote?.low, fmt: "currency" },
    { label: "Prev Close", value: quote?.previous_close, fmt: "currency" },
    { label: "Volume", value: quote?.volume, fmt: "number" },
    { label: "Market Cap", value: quote?.market_cap, fmt: "number" },
    { label: "P/E", value: quote?.pe_ratio, fmt: "decimal" },
    { label: "EPS", value: quote?.eps, fmt: "decimal" },
    { label: "Div Yield", value: quote?.dividend_yield, fmt: "percent" },
    { label: "52W High", value: quote?.week_52_high, fmt: "currency" },
    { label: "52W Low", value: quote?.week_52_low, fmt: "currency" },
    { label: "Industry", value: quote?.industry, fmt: "text" },
  ];

  const formatStat = (value: unknown, fmt: string) => {
    if (value === undefined || value === null) return "—";
    const num = Number(value);
    if (fmt === "currency") return formatCurrency(num);
    if (fmt === "number") return formatNumber(num);
    if (fmt === "percent") return `${num.toFixed(2)}%`;
    if (fmt === "decimal") return num.toFixed(2);
    return String(value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/stocks">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h1 className="font-display text-2xl lg:text-3xl font-bold">{symbol}</h1>
          {quote?.company_name && (
            <p className="text-muted-foreground">{quote.company_name}</p>
          )}
        </motion.div>
      </div>

      {quoteLoading ? (
        <Skeleton className="h-32 w-full rounded-2xl" />
      ) : quote ? (
        <Card className="glow-emerald">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {quote.sector && <Badge variant="info">{quote.sector}</Badge>}
                  {quote.industry && <Badge variant="outline">{quote.industry}</Badge>}
                </div>
                <p className="font-display text-4xl font-bold mt-3">
                  {formatCurrency(quote.current_price)}
                </p>
                <p className={cn("text-lg mt-1", getChangeColor(quote.change_percent ?? 0))}>
                  {(quote.change_percent ?? 0) >= 0 ? "+" : ""}
                  {(quote.change_percent ?? 0).toFixed(2)}%
                </p>
              </div>
              <div className="flex gap-3">
                <Link href={`/predict?symbol=${symbol}`}>
                  <Button variant="secondary">
                    <Brain className="h-4 w-4" />
                    AI Predict
                  </Button>
                </Link>
                <Link href={`/technical?symbol=${symbol}`}>
                  <Button variant="outline">Technical</Button>
                </Link>
                <Link href={`/sentiment?symbol=${symbol}`}>
                  <Button variant="outline">
                    <Eye className="h-4 w-4" />
                    Sentiment
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Price History (6M)</CardTitle>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <Skeleton className="h-[350px] w-full" />
          ) : history?.bars ? (
            <PriceChart data={history.bars} height={350} showVolume />
          ) : (
            <p className="text-muted-foreground text-center py-12">No chart data</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fundamentals</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="p-4 rounded-xl bg-muted/20 border border-border/50">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  {stat.label}
                </p>
                <p className="font-semibold mt-2 text-lg">
                  {formatStat(stat.value, stat.fmt)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
