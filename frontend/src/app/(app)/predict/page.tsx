"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Brain, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { PredictionResponse } from "@/types";
import { cn, getTrendColor } from "@/lib/utils";

const MODELS = [
  { id: "ensemble", label: "Ensemble (Recommended)" },
  { id: "lstm", label: "LSTM" },
  { id: "xgboost", label: "XGBoost" },
  { id: "random_forest", label: "Random Forest" },
  { id: "lightgbm", label: "LightGBM" },
];

export default function PredictPage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="h-40 w-full" /></div>}>
      <PredictPageInner />
    </Suspense>
  );
}

function PredictPageInner() {
  const searchParams = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get("symbol") || "AAPL");
  const [model, setModel] = useState("ensemble");

  const mutation = useMutation({
    mutationFn: (payload: { symbol: string; model: string }) =>
      apiFetch<PredictionResponse>("/predictions", {
        method: "POST",
        body: JSON.stringify({
          symbol: payload.symbol,
          model: payload.model,
          include_explanation: true,
        }),
      }),
  });

  const result = mutation.data;
  const loading = mutation.isPending;

  const getTrendIcon = (trend: string) => {
    if (trend.toLowerCase().includes("bull")) return TrendingUp;
    if (trend.toLowerCase().includes("bear")) return TrendingDown;
    return Minus;
  };

  const featureEntries = result
    ? Object.entries(result.feature_importance).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">AI Prediction</h1>
        <p className="text-muted-foreground mt-1">
          Ensemble ML trend forecasting with explainability
        </p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                label="Symbol"
                placeholder="AAPL"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              />
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => mutation.mutate({ symbol, model })}
                loading={loading}
                className="w-full sm:w-auto"
              >
                <Brain className="h-4 w-4" />
                Run Prediction
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {mutation.isError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to generate prediction. Please try again.
        </div>
      )}

      {loading && (
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      )}

      {result && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="glow-emerald">
            <CardHeader>
              <CardTitle>Prediction Result</CardTitle>
              <Badge variant="outline">{result.model_used}</Badge>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                {(() => {
                  const Icon = getTrendIcon(result.trend);
                  return (
                    <div className="p-4 rounded-2xl bg-emerald/10">
                      <Icon className={cn("h-10 w-10", getTrendColor(result.trend))} />
                    </div>
                  );
                })()}
                <div>
                  <p className="font-display text-3xl font-bold capitalize">
                    {result.trend}
                  </p>
                  <p className="text-muted-foreground">
                    Confidence: {result.confidence.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Probability Distribution</p>
                {Object.entries(result.probabilities).map(([key, val]) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-sm capitalize w-20">{key}</span>
                    <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        className="h-full bg-emerald rounded-full"
                      />
                    </div>
                    <span className="text-sm font-medium w-12 text-right">
                      {val.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-muted/20">
                <p className="text-xs text-muted-foreground">Expected Volatility</p>
                <p className="font-semibold text-lg">
                  {result.expected_volatility.toFixed(2)}%
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feature Importance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {featureEntries.slice(0, 8).map(([feature, importance]) => (
                  <div key={feature} className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-28 truncate">
                      {feature}
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className="h-full bg-cyan rounded-full"
                        style={{ width: `${importance * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium w-12 text-right">
                      {(importance * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>AI Explanation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed mb-4">
                {result.explanation}
              </p>
              {result.reason.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Key Factors:</p>
                  <ul className="space-y-2">
                    {result.reason.map((r, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <span className="text-emerald mt-0.5">•</span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
