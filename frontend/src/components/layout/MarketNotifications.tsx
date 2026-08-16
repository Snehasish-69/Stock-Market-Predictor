"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bell, TrendingDown, TrendingUp } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatPercent } from "@/lib/utils";
import type { DashboardAnalytics } from "@/types";

interface MarketUpdate {
  id: string;
  text: string;
  type: "mood" | "gainer" | "loser" | "index";
}

function buildMarketUpdates(data?: DashboardAnalytics): MarketUpdate[] {
  if (!data) return [];

  const updates: MarketUpdate[] = [
    {
      id: "mood",
      text: `Mood: ${data.ai_market_mood} (${data.ai_market_mood_score.toFixed(0)}%)`,
      type: "mood",
    },
  ];

  const indices =
    (data.market_overview?.indices as Array<{
      name?: string;
      symbol?: string;
      change_percent?: number;
    }>) || [];

  const mainIndex = indices.find((i) => i.symbol === "SPY") || indices[0];
  if (mainIndex?.change_percent != null) {
    updates.push({
      id: "index",
      text: `${mainIndex.name || mainIndex.symbol} ${formatPercent(mainIndex.change_percent, 1)}`,
      type: "index",
    });
  }

  data.top_gainers?.slice(0, 2).forEach((g) => {
    updates.push({
      id: `gainer-${g.symbol}`,
      text: `${g.symbol} ${formatPercent(Number(g.change_percent), 1)}`,
      type: "gainer",
    });
  });

  const topLoser = data.top_losers?.[0];
  if (topLoser) {
    updates.push({
      id: `loser-${topLoser.symbol}`,
      text: `${topLoser.symbol} ${formatPercent(Number(topLoser.change_percent), 1)}`,
      type: "loser",
    });
  }

  return updates.slice(0, 5);
}

export function MarketNotifications() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => apiFetch<DashboardAnalytics>("/analytics/dashboard"),
    refetchInterval: 60_000,
  });

  const updates = buildMarketUpdates(data);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="p-2 rounded-lg hover:bg-muted/30 text-muted-foreground relative"
        aria-label="Market notifications"
        aria-expanded={open}
      >
        <Bell className="h-5 w-5" />
        {updates.length > 0 && (
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-emerald rounded-full" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 glass-strong rounded-xl border border-border shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-border/60">
            <p className="text-sm font-semibold">Market Updates</p>
            <p className="text-xs text-muted-foreground">Refreshes every minute</p>
          </div>

          <div className="py-1.5 max-h-56 overflow-y-auto">
            {isLoading ? (
              <p className="px-4 py-3 text-xs text-muted-foreground">Loading updates...</p>
            ) : updates.length > 0 ? (
              updates.map((update) => (
                <div
                  key={update.id}
                  className="px-4 py-2.5 flex items-center gap-2.5 text-sm hover:bg-muted/20 transition-colors"
                >
                  {update.type === "gainer" && (
                    <TrendingUp className="h-3.5 w-3.5 text-emerald shrink-0" />
                  )}
                  {update.type === "loser" && (
                    <TrendingDown className="h-3.5 w-3.5 text-[var(--danger-text)] shrink-0" />
                  )}
                  {update.type === "mood" && (
                    <span className="h-2 w-2 rounded-full bg-cyan shrink-0" />
                  )}
                  {update.type === "index" && (
                    <span className="h-2 w-2 rounded-full bg-emerald shrink-0" />
                  )}
                  <span className="text-foreground leading-snug truncate">{update.text}</span>
                </div>
              ))
            ) : (
              <p className="px-4 py-3 text-xs text-muted-foreground">No market updates yet.</p>
            )}
          </div>

          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="block px-4 py-2.5 text-xs text-center text-emerald border-t border-border/60 hover:bg-muted/20 transition-colors"
          >
            View dashboard
          </Link>
        </div>
      )}
    </div>
  );
}
