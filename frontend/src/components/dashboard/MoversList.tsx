"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn, formatCurrency, getChangeColor } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

interface Mover {
  symbol: string;
  name?: string;
  price: number;
  change_percent: number;
}

interface MoversListProps {
  title: string;
  movers: Mover[];
  type: "gainers" | "losers";
  loading?: boolean;
}

export function MoversList({ title, movers, type, loading }: MoversListProps) {
  if (loading) {
    return (
      <div className="glass rounded-2xl p-6 space-y-3">
        <Skeleton className="h-5 w-32" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  const Icon = type === "gainers" ? TrendingUp : TrendingDown;
  const iconColor = type === "gainers" ? "text-emerald" : "text-red-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className={cn("h-5 w-5", iconColor)} />
        <h3 className="font-display text-lg font-semibold">{title}</h3>
      </div>
      <div className="space-y-2">
        {movers.slice(0, 5).map((mover, i) => (
          <Link
            key={mover.symbol}
            href={`/stocks/${mover.symbol}`}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
              <div>
                <p className="font-semibold text-sm">{mover.symbol}</p>
                {mover.name && (
                  <p className="text-xs text-muted-foreground truncate max-w-[120px]">
                    {mover.name}
                  </p>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{formatCurrency(mover.price)}</p>
              <p className={cn("text-xs", getChangeColor(mover.change_percent))}>
                {mover.change_percent >= 0 ? "+" : ""}
                {mover.change_percent.toFixed(2)}%
              </p>
            </div>
          </Link>
        ))}
        {movers.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No data</p>
        )}
      </div>
    </motion.div>
  );
}
