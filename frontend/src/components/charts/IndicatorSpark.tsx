"use client";

import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { chartTooltipStyle, toSeriesPoints, useChartTheme } from "@/lib/chart-theme";

interface IndicatorSparkProps {
  data: unknown[];
  color?: string;
  height?: number;
}

export function IndicatorSpark({ data, color = "#10B981", height = 48 }: IndicatorSparkProps) {
  const chartTheme = useChartTheme();
  const chartData = toSeriesPoints(data);

  if (!chartData.length) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData}>
        <YAxis domain={["auto", "auto"]} hide />
        <Tooltip
          contentStyle={{
            ...chartTooltipStyle(chartTheme),
            fontSize: "12px",
          }}
          formatter={(value: number) => [value.toFixed(2), "Value"]}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
