"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn, formatCurrency, formatPercent, getChangeColor } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: LucideIcon;
  loading?: boolean;
  prefix?: string;
  suffix?: string;
}

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon: Icon,
  loading,
  prefix,
  suffix,
}: StatCardProps) {
  if (loading) {
    return (
      <div className="glass rounded-2xl p-6 space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-20" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-2xl p-5 sm:p-6 hover:border-emerald/20 transition-all duration-300 hover:shadow-lg hover:shadow-emerald/5"
    >
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        {Icon && (
          <div className="p-2 rounded-lg bg-emerald/10">
            <Icon className="h-4 w-4 text-emerald" />
          </div>
        )}
      </div>
      <p className="font-display text-2xl font-bold mt-2 text-foreground">
        {prefix}{typeof value === "number" ? formatCurrency(value) : value}{suffix}
      </p>
      {change !== undefined && (
        <p className={cn("text-sm mt-1", getChangeColor(change))}>
          {formatPercent(change)} {changeLabel || "today"}
        </p>
      )}
    </motion.div>
  );
}
