"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PriceChart } from "@/components/charts/PriceChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { StockHistory, StockQuote, StockSearchResult } from "@/types";
import { cn, formatCurrency, formatNumber, getChangeColor } from "@/lib/utils";

export default function StocksPage() {
  const [query, setQuery] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("AAPL");
  const [searchInput, setSearchInput] = useState("");

  const { data: searchResults } = useQuery({
    queryKey: ["stock-search", searchInput],
    queryFn: () => apiFetch<StockSearchResult[]>(`/stocks/search?q=${encodeURIComponent(searchInput)}`),
    enabled: searchInput.length >= 1,
  });

  const { data: quote, isLoading: quoteLoading } = useQuery({
    queryKey: ["stock-quote", selectedSymbol],
    queryFn: () => apiFetch<StockQuote>(`/stocks/${selectedSymbol}`),
  });

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["stock-history", selectedSymbol],
    queryFn: () => apiFetch<StockHistory>(`/stocks/${selectedSymbol}/history?timeframe=3M`),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSelectedSymbol(query.trim().toUpperCase());
      setSearchInput("");
    }
  };

  const stats = [
    { label: "Open", value: quote?.open },
    { label: "High", value: quote?.high },
    { label: "Low", value: quote?.low },
    { label: "Volume", value: quote?.volume, format: "number" },
    { label: "Market Cap", value: quote?.market_cap, format: "number" },
    { label: "P/E Ratio", value: quote?.pe_ratio },
    { label: "EPS", value: quote?.eps },
    { label: "52W High", value: quote?.week_52_high },
    { label: "52W Low", value: quote?.week_52_low },
    { label: "Sector", value: quote?.sector, format: "text" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Stocks</h1>
        <p className="text-muted-foreground mt-1">Search and analyze market data</p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search symbol (e.g. AAPL, MSFT)"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchInput(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-muted/50 border border-border text-black placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-emerald/40"
              />
              {searchResults && searchResults.length > 0 && searchInput && (
                <div className="absolute top-full mt-2 w-full glass rounded-xl border border-border z-10 overflow-hidden">
                  {searchResults.map((r) => (
                    <button
                      key={r.symbol}
                      type="button"
                      onClick={() => {
                        setSelectedSymbol(r.symbol);
                        setQuery(r.symbol);
                        setSearchInput("");
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-muted/30 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold">{r.symbol}</span>
                        <span className="text-muted-foreground text-sm ml-2">{r.name}</span>
                      </div>
                      {r.exchange && (
                        <Badge variant="outline">{r.exchange}</Badge>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {quoteLoading ? (
        <Skeleton className="h-48 w-full rounded-2xl" />
      ) : quote ? (
        <Card className="glow-emerald">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-3xl font-bold">{quote.symbol}</h2>
                  {quote.sector && <Badge variant="info">{quote.sector}</Badge>}
                </div>
                <p className="text-muted-foreground">{quote.company_name}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-3xl font-bold">
                  {formatCurrency(quote.current_price)}
                </p>
                <p className={cn("text-lg", getChangeColor(quote.change_percent ?? 0))}>
                  {(quote.change_percent ?? 0) >= 0 ? "+" : ""}
                  {(quote.change_percent ?? 0).toFixed(2)}%
                  {quote.change !== undefined && quote.change !== null && (
                    <span className="text-sm ml-2">
                      ({quote.change >= 0 ? "+" : ""}{formatCurrency(quote.change)})
                    </span>
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Price Chart (3M)</CardTitle>
          <Link href={`/stocks/${selectedSymbol}`} className="text-xs text-emerald hover:underline">
            Full details
          </Link>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <Skeleton className="h-[300px] w-full" />
          ) : history?.bars ? (
            <PriceChart data={history.bars} height={300} />
          ) : (
            <p className="text-muted-foreground text-center py-12">No chart data</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="p-4 rounded-xl bg-muted/20">
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="font-semibold mt-1">
                  {stat.value === undefined || stat.value === null
                    ? "—"
                    : stat.format === "number"
                      ? formatNumber(Number(stat.value))
                      : stat.format === "text"
                        ? String(stat.value)
                        : typeof stat.value === "number"
                          ? stat.value.toFixed(2)
                          : stat.value}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
