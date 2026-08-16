"use client";

import { useTheme } from "@/providers/theme-provider";

export interface ChartTheme {
  grid: string;
  axis: string;
  axisLine: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipColor: string;
}

export function getChartTheme(theme: "dark" | "light" = "dark"): ChartTheme {
  const isLight = theme === "light";
  return {
    grid: isLight ? "rgba(15, 23, 42, 0.08)" : "rgba(148, 163, 184, 0.1)",
    axis: isLight ? "#64748B" : "#94A3B8",
    axisLine: isLight ? "rgba(15, 23, 42, 0.12)" : "rgba(148, 163, 184, 0.2)",
    tooltipBg: "var(--tooltip-bg)",
    tooltipBorder: "var(--tooltip-border)",
    tooltipColor: "var(--foreground)",
  };
}

export function useChartTheme(): ChartTheme {
  const { theme } = useTheme();
  return getChartTheme(theme);
}

export function chartTooltipStyle(chartTheme: ChartTheme) {
  return {
    background: chartTheme.tooltipBg,
    border: `1px solid ${chartTheme.tooltipBorder}`,
    borderRadius: "8px",
    color: chartTheme.tooltipColor,
  };
}

export interface SeriesPoint {
  time?: string;
  value: number;
}

export function toSeriesPoints(data: unknown[]): { index: number; time?: string; value: number }[] {
  return data
    .map((point, index) => {
      if (point && typeof point === "object" && "value" in point) {
        const entry = point as SeriesPoint;
        return { index, time: entry.time, value: Number(entry.value) };
      }
      return { index, value: Number(point) };
    })
    .filter((point) => !Number.isNaN(point.value));
}

export function mergeIndicatorSeries(series?: Record<string, unknown[]>) {
  if (!series?.close?.length) return [];

  const close = series.close as SeriesPoint[];

  return close.map((point, index) => {
    const read = (key: string) => {
      const entry = series[key]?.[index] as SeriesPoint | undefined;
      return entry?.value;
    };

    return {
      time: point.time || String(index),
      close: point.value,
      bb_upper: read("bb_upper"),
      bb_lower: read("bb_lower"),
      bb_mid: read("sma_20"),
      rsi: read("rsi"),
      macd: read("macd"),
      macd_signal: read("macd_signal"),
    };
  });
}
