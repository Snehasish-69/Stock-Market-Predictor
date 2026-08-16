"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { ModelMetrics } from "@/types";
import { cn } from "@/lib/utils";

export default function ModelsPage() {
  const [symbol, setSymbol] = useState("AAPL");
  const [inputSymbol, setInputSymbol] = useState("AAPL");

  const { data: metrics, isLoading, error } = useQuery({
    queryKey: ["model-metrics", symbol],
    queryFn: () =>
      apiFetch<ModelMetrics[]>(`/predictions/metrics?symbol=${encodeURIComponent(symbol)}`),
  });

  const handleLoad = () => setSymbol(inputSymbol.toUpperCase());

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 0.7) return "text-emerald";
    if (accuracy >= 0.5) return "text-cyan";
    return "text-amber-400";
  };

  const bestModel = metrics?.reduce(
    (best, m) => (m.accuracy > (best?.accuracy ?? 0) ? m : best),
    metrics[0]
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Model Comparison</h1>
        <p className="text-muted-foreground mt-1">
          Compare ML model performance metrics
        </p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                label="Symbol"
                value={inputSymbol}
                onChange={(e) => setInputSymbol(e.target.value.toUpperCase())}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleLoad}>
                <BarChart3 className="h-4 w-4" />
                Load Metrics
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to load model metrics.
        </div>
      )}

      {bestModel && (
        <Card className="glow-emerald">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-emerald" />
              <span className="font-medium">Best performing model for {symbol}:</span>
              <Badge variant="success">{bestModel.model}</Badge>
              <span className="text-muted-foreground text-sm">
                Accuracy: {(bestModel.accuracy * 100).toFixed(1)}%
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Model Metrics</CardTitle>
          <Badge variant="outline">{symbol}</Badge>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b border-border">
                    <th className="pb-3 text-left">Model</th>
                    <th className="pb-3 text-right">RMSE</th>
                    <th className="pb-3 text-right">MAE</th>
                    <th className="pb-3 text-right">Accuracy</th>
                    <th className="pb-3 text-right">Precision</th>
                    <th className="pb-3 text-right">Recall</th>
                    <th className="pb-3 text-right">F1</th>
                  </tr>
                </thead>
                <tbody>
                  {(metrics ?? []).map((m) => (
                    <tr
                      key={m.model}
                      className={cn(
                        "border-b border-border/50",
                        m.model === bestModel?.model && "bg-emerald/5"
                      )}
                    >
                      <td className="py-3 font-semibold capitalize">
                        {m.model.replace(/_/g, " ")}
                        {m.model === bestModel?.model && (
                          <Badge variant="success" className="ml-2">Best</Badge>
                        )}
                      </td>
                      <td className="py-3 text-right">{m.rmse.toFixed(4)}</td>
                      <td className="py-3 text-right">{m.mae.toFixed(4)}</td>
                      <td
                        className={cn(
                          "py-3 text-right font-medium",
                          getAccuracyColor(m.accuracy)
                        )}
                      >
                        {(m.accuracy * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-right">
                        {(m.precision * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-right">
                        {(m.recall * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 text-right">
                        {(m.f1 * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(metrics ?? []).length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No model metrics available
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
