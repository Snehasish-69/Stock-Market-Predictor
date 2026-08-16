"use client";

import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { chartTooltipStyle, mergeIndicatorSeries, useChartTheme } from "@/lib/chart-theme";
import { formatCurrency } from "@/lib/utils";
import type { IndicatorResponse } from "@/types";

interface TechnicalChartsProps {
  series?: IndicatorResponse["series"];
  symbol: string;
  loading?: boolean;
}

function formatAxisDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function TechnicalCharts({ series, symbol, loading }: TechnicalChartsProps) {
  const chartTheme = useChartTheme();
  const chartData = mergeIndicatorSeries(series as Record<string, unknown[]> | undefined);
  const tooltipStyle = chartTooltipStyle(chartTheme);

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="pt-6">
              <div className="h-[260px] rounded-xl bg-muted/30 animate-pulse" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!chartData.length) return null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{symbol} — Price & Bollinger Bands</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis
                dataKey="time"
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={{ stroke: chartTheme.axisLine }}
                tickLine={false}
                tickFormatter={formatAxisDate}
              />
              <YAxis
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={["auto", "auto"]}
                tickFormatter={(value) => `$${value}`}
                width={64}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(label) => formatAxisDate(String(label))}
                formatter={(value: number, name: string) => [formatCurrency(value), name]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="bb_upper"
                name="Upper Band"
                stroke="#F87171"
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="bb_mid"
                name="Middle (SMA 20)"
                stroke="#10B981"
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="4 4"
              />
              <Line
                type="monotone"
                dataKey="bb_lower"
                name="Lower Band"
                stroke="#22D3EE"
                strokeWidth={1.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="close"
                name="Close"
                stroke="#A78BFA"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>RSI (14)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis
                dataKey="time"
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={{ stroke: chartTheme.axisLine }}
                tickLine={false}
                tickFormatter={formatAxisDate}
              />
              <YAxis
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={[0, 100]}
                width={40}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(label) => formatAxisDate(String(label))}
                formatter={(value: number) => [value.toFixed(2), "RSI"]}
              />
              <ReferenceLine y={70} stroke="#F87171" strokeDasharray="4 4" label="Overbought" />
              <ReferenceLine y={30} stroke="#10B981" strokeDasharray="4 4" label="Oversold" />
              <Line type="monotone" dataKey="rsi" stroke="#10B981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>MACD</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis
                dataKey="time"
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={{ stroke: chartTheme.axisLine }}
                tickLine={false}
                tickFormatter={formatAxisDate}
              />
              <YAxis
                tick={{ fill: chartTheme.axis, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={["auto", "auto"]}
                width={48}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(label) => formatAxisDate(String(label))}
                formatter={(value: number, name: string) => [value.toFixed(4), name]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="macd"
                name="MACD"
                stroke="#22D3EE"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="macd_signal"
                name="Signal"
                stroke="#FBBF24"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
