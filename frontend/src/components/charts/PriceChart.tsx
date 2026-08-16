"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CandleBar } from "@/types";
import { chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";
import { formatCurrency } from "@/lib/utils";

interface PriceChartProps {
  data: CandleBar[];
  height?: number;
  showVolume?: boolean;
}

export function PriceChart({ data, height = 300, showVolume = false }: PriceChartProps) {
  const chartTheme = useChartTheme();
  const chartData = data.map((bar) => ({
    time: bar.time,
    close: bar.close,
    high: bar.high,
    low: bar.low,
    open: bar.open,
    volume: bar.volume,
  }));

  const isPositive =
    chartData.length >= 2
      ? chartData[chartData.length - 1].close >= chartData[0].close
      : true;

  const color = isPositive ? "#10B981" : "#F87171";

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
        <XAxis
          dataKey="time"
          tick={{ fill: chartTheme.axis, fontSize: 11 }}
          axisLine={{ stroke: chartTheme.axisLine }}
          tickLine={false}
          tickFormatter={(v) => {
            const d = new Date(v);
            return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          }}
        />
        <YAxis
          tick={{ fill: chartTheme.axis, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          domain={["auto", "auto"]}
          tickFormatter={(v) => `$${v}`}
          width={60}
        />
        <Tooltip
          contentStyle={chartTooltipStyle(chartTheme)}
          formatter={(value: number) => [formatCurrency(value), "Price"]}
          labelFormatter={(label) => new Date(label).toLocaleDateString()}
        />
        <Area
          type="monotone"
          dataKey="close"
          stroke={color}
          strokeWidth={2}
          fill="url(#priceGradient)"
        />
        {showVolume && (
          <Area
            type="monotone"
            dataKey="volume"
            stroke="#22D3EE"
            strokeWidth={1}
            fill="rgba(34,211,238,0.1)"
            yAxisId="volume"
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}
