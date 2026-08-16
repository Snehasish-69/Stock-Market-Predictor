"use client";

import { cn, getChangeColor } from "@/lib/utils";

interface HeatmapProps {
  data: Record<string, unknown>[];
}

export function Heatmap({ data }: HeatmapProps) {
  if (!data.length) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        No heatmap data available
      </div>
    );
  }

  const getIntensity = (change: number) => {
    const abs = Math.min(Math.abs(change), 5);
    const opacity = 0.15 + (abs / 5) * 0.55;
    if (change > 0) return `rgba(16, 185, 129, ${opacity})`;
    if (change < 0) return `rgba(248, 113, 113, ${opacity})`;
    return "rgba(148, 163, 184, 0.1)";
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
      {data.map((item, i) => {
        const symbol = String(item.symbol || item.name || `S${i}`);
        const change = Number(item.change_percent || item.change || 0);
        const sector = String(item.sector || "");

        return (
          <div
            key={symbol}
            className={cn(
              "rounded-xl p-3 border border-border/50 transition-all hover:scale-105",
              "cursor-default"
            )}
            style={{ backgroundColor: getIntensity(change) }}
          >
            <div className="font-semibold text-sm text-foreground">{symbol}</div>
            {sector && (
              <div className="text-xs text-muted-foreground truncate">{sector}</div>
            )}
            <div className={cn("text-sm font-medium mt-1", getChangeColor(change))}>
              {change >= 0 ? "+" : ""}{change.toFixed(2)}%
            </div>
          </div>
        );
      })}
    </div>
  );
}
