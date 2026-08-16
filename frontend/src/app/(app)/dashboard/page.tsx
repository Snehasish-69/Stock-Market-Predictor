"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { motion } from "framer-motion";
import { DollarSign, Eye, TrendingUp, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatCard } from "@/components/dashboard/StatCard";
import { MoodGauge } from "@/components/dashboard/MoodGauge";
import { MoversList } from "@/components/dashboard/MoversList";
import { InsightFeed } from "@/components/dashboard/InsightFeed";
import { LiveMarketChart } from "@/components/dashboard/LiveMarketChart";
import { MarketDocs } from "@/components/dashboard/MarketDocs";
import { Heatmap } from "@/components/charts/Heatmap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { DashboardAnalytics, WatchlistOut } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardAnalytics>("/analytics/dashboard"),
    refetchInterval: 60_000,
  });

  const { data: watchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => apiFetch<WatchlistOut[]>("/watchlist"),
  });

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-400">Failed to load dashboard data.</p>
      </div>
    );
  }

  const gainers = (data?.top_gainers || []).map((g) => ({
    symbol: String(g.symbol),
    name: g.name ? String(g.name) : undefined,
    price: Number(g.price),
    change_percent: Number(g.change_percent),
  }));

  const losers = (data?.top_losers || []).map((l) => ({
    symbol: String(l.symbol),
    name: l.name ? String(l.name) : undefined,
    price: Number(l.price),
    change_percent: Number(l.change_percent),
  }));

  const insights = (data?.recent_insights || []).map((i) => ({
    symbol: i.symbol ? String(i.symbol) : undefined,
    trend: i.trend ? String(i.trend) : undefined,
    confidence: i.confidence ? Number(i.confidence) : undefined,
    explanation: i.explanation ? String(i.explanation) : undefined,
    created_at: i.created_at ? String(i.created_at) : null,
  }));

  return (
    <div className="space-y-6 lg:space-y-8 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base">
          Real-time market overview, predictions, and portfolio insights
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        <StatCard
          title="Portfolio Value"
          value={data?.portfolio_value ?? 0}
          change={data?.todays_gain_loss_pct}
          icon={Wallet}
          loading={isLoading}
        />
        <StatCard
          title="Today's P&L"
          value={data?.todays_gain_loss ?? 0}
          icon={DollarSign}
          loading={isLoading}
        />
        <StatCard
          title="Watchlist"
          value={data?.watchlist_count ?? 0}
          suffix=" stocks"
          icon={Eye}
          loading={isLoading}
        />
        <StatCard
          title="Market Mood Score"
          value={`${(data?.ai_market_mood_score ?? 0).toFixed(0)}%`}
          icon={TrendingUp}
          loading={isLoading}
        />
      </div>

      <LiveMarketChart />

      <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6 lg:space-y-8">
          <MoodGauge
            mood={data?.ai_market_mood ?? "neutral"}
            score={data?.ai_market_mood_score ?? 50}
            loading={isLoading}
          />

          <Card hover>
            <CardHeader>
              <CardTitle>Sector Heatmap</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-48 w-full rounded-xl" />
              ) : (
                <Heatmap data={data?.heatmap ?? []} />
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <MoversList title="Top Gainers" movers={gainers} type="gainers" loading={isLoading} />
            <MoversList title="Top Losers" movers={losers} type="losers" loading={isLoading} />
          </div>
        </div>

        <div className="space-y-6 lg:space-y-8">
          <MarketDocs />
          <InsightFeed insights={insights} loading={isLoading} />

          <Card hover>
            <CardHeader>
              <CardTitle>Watchlist Preview</CardTitle>
              <Link href="/watchlist" className="text-xs text-emerald hover:underline font-medium">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-32 w-full rounded-xl" />
              ) : (
                <div className="space-y-1">
                  {(watchlist ?? []).slice(0, 5).map((item) => (
                    <Link
                      key={item.id}
                      href={`/stocks/${item.symbol}`}
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/30 transition-colors"
                    >
                      <div>
                        <p className="font-semibold text-sm">{item.symbol}</p>
                        <p className="text-xs text-muted-foreground">{item.company_name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatCurrency(item.current_price ?? 0)}</p>
                        {item.ai_alert_status && (
                          <Badge variant="info" className="mt-1">
                            {item.ai_alert_status}
                          </Badge>
                        )}
                      </div>
                    </Link>
                  ))}
                  {(watchlist ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No watchlist items yet
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
