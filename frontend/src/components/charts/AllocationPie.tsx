"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { chartTooltipStyle, useChartTheme } from "@/lib/chart-theme";

const COLORS = [
  "#10B981",
  "#22D3EE",
  "#34D399",
  "#67E8F9",
  "#6EE7B7",
  "#A5F3FC",
  "#059669",
  "#0891B2",
];

interface AllocationPieProps {
  data: Record<string, unknown>[];
  height?: number;
}

export function AllocationPie({ data, height = 260 }: AllocationPieProps) {
  const chartTheme = useChartTheme();
  const chartData = data.map((item) => ({
    name: String(item.symbol || item.sector || item.name || "Other"),
    value: Number(item.weight || item.value || item.percent || 0),
  }));

  if (!chartData.length) {
    return (
      <div className="text-sm text-muted-foreground text-center py-8">
        No allocation data
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={chartTooltipStyle(chartTheme)}
          formatter={(value: number) => [`${value.toFixed(1)}%`, "Weight"]}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
