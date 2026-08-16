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
import { chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";
import { formatCurrency } from "@/lib/utils";

interface EquityChartProps {
  data: Record<string, unknown>[];
  height?: number;
}

export function EquityChart({ data, height = 280 }: EquityChartProps) {
  const chartTheme = useChartTheme();
  const chartData = data.map((point) => ({
    date: String(point.date || point.time || ""),
    equity: Number(point.equity || point.value || 0),
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
        <XAxis
          dataKey="date"
          tick={{ fill: chartTheme.axis, fontSize: 11 }}
          axisLine={{ stroke: chartTheme.axisLine }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: chartTheme.axis, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => formatCurrency(v)}
          width={80}
        />
        <Tooltip
          contentStyle={chartTooltipStyle(chartTheme)}
          formatter={(value: number) => [formatCurrency(value), "Equity"]}
        />
        <Area
          type="monotone"
          dataKey="equity"
          stroke="#22D3EE"
          strokeWidth={2}
          fill="url(#equityGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
