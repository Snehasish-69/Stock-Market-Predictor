"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Brain, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { getTrendColor } from "@/lib/utils";

interface Insight {
  symbol?: string;
  trend?: string;
  confidence?: number;
  explanation?: string;
  created_at?: string | null;
}

interface InsightFeedProps {
  insights: Insight[];
  loading?: boolean;
}

export function InsightFeed({ insights, loading }: InsightFeedProps) {
  if (loading) {
    return (
      <div className="glass rounded-2xl p-6 space-y-4">
        <Skeleton className="h-5 w-40" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  const getBadgeVariant = (trend?: string) => {
    if (!trend) return "default";
    if (trend.toLowerCase().includes("bull")) return "success";
    if (trend.toLowerCase().includes("bear")) return "danger";
    return "info";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-5 w-5 text-cyan" />
        <h3 className="font-display text-lg font-semibold">AI Insights</h3>
      </div>
      <div className="space-y-3">
        {insights.slice(0, 5).map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 rounded-xl bg-muted/20 border border-border/50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {insight.symbol && (
                  <Link
                    href={`/stocks/${insight.symbol}`}
                    className="font-semibold text-sm hover:text-emerald transition-colors"
                  >
                    {insight.symbol}
                  </Link>
                )}
                {insight.trend && (
                  <Badge variant={getBadgeVariant(insight.trend)}>
                    {insight.trend}
                  </Badge>
                )}
              </div>
              {insight.confidence && (
                <span className="text-xs text-muted-foreground">
                  {insight.confidence.toFixed(0)}% conf.
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {insight.explanation || "No explanation available."}
            </p>
          </motion.div>
        ))}
        {insights.length === 0 && (
          <div className="text-center py-8">
            <Brain className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Run predictions to generate AI insights
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
