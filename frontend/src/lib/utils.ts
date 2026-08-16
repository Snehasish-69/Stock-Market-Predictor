import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2): string {
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
  return value.toFixed(2);
}

export function getTrendColor(trend: string): string {
  switch (trend.toLowerCase()) {
    case "bullish":
    case "positive":
      return "text-emerald";
    case "bearish":
    case "negative":
      return "text-[var(--danger-text)]";
    default:
      return "text-cyan";
  }
}

export function getChangeColor(value: number): string {
  if (value > 0) return "text-emerald";
  if (value < 0) return "text-[var(--danger-text)]";
  return "text-muted-foreground";
}
