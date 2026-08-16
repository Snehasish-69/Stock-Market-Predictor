"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Newspaper, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { SentimentResponse } from "@/types";
import { cn } from "@/lib/utils";

export default function SentimentPage() {
  return (
    <Suspense fallback={<div className="p-6"><Skeleton className="h-40 w-full" /></div>}>
      <SentimentPageInner />
    </Suspense>
  );
}

function SentimentPageInner() {
  const searchParams = useSearchParams();
  const [symbol, setSymbol] = useState(searchParams.get("symbol") || "");
  const [inputSymbol, setInputSymbol] = useState(symbol);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["sentiment", symbol],
    queryFn: () =>
      apiFetch<SentimentResponse>(
        symbol ? `/sentiment?symbol=${encodeURIComponent(symbol)}` : "/sentiment"
      ),
  });

  const handleLoad = () => {
    setSymbol(inputSymbol.toUpperCase());
    refetch();
  };

  const gauges = [
    { label: "Positive", value: data?.positive_pct ?? 0, color: "bg-emerald" },
    { label: "Neutral", value: data?.neutral_pct ?? 0, color: "bg-slate-400" },
    { label: "Negative", value: data?.negative_pct ?? 0, color: "bg-red-400" },
  ];

  const getLabelVariant = (label: string) => {
    if (label.toLowerCase().includes("positive") || label.toLowerCase().includes("bull"))
      return "success";
    if (label.toLowerCase().includes("negative") || label.toLowerCase().includes("bear"))
      return "danger";
    return "info";
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl lg:text-3xl font-bold">Sentiment Analysis</h1>
        <p className="text-muted-foreground mt-1">News sentiment gauges and AI summaries</p>
      </motion.div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                label="Symbol (optional — leave empty for market)"
                placeholder="AAPL or leave blank"
                value={inputSymbol}
                onChange={(e) => setInputSymbol(e.target.value.toUpperCase())}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleLoad}>
                <Sparkles className="h-4 w-4" />
                Analyze Sentiment
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400">
          Failed to load sentiment data.
        </div>
      )}

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : data ? (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="glow-emerald">
              <CardHeader>
                <CardTitle>Sentiment Gauges</CardTitle>
                {data.symbol && <Badge variant="outline">{data.symbol}</Badge>}
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 rounded-xl bg-emerald/10">
                    <Sparkles className="h-6 w-6 text-emerald" />
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold capitalize">
                      {data.overall_label}
                    </p>
                    <p className="text-muted-foreground">
                      Score: {data.overall_score.toFixed(1)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {gauges.map((gauge) => (
                    <div key={gauge.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{gauge.label}</span>
                        <span className="font-medium">{gauge.value.toFixed(1)}%</span>
                      </div>
                      <div className="h-3 rounded-full bg-muted/50 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${gauge.value}%` }}
                          transition={{ duration: 0.8 }}
                          className={cn("h-full rounded-full", gauge.color)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {data.ai_summary || "No summary available."}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>
                <Newspaper className="h-5 w-5 inline mr-2" />
                Headlines
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.headlines.map((headline, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl bg-muted/20 border border-border/50"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-sm">
                          {String(headline.title || headline.headline || "News item")}
                        </p>
                        {"source" in headline && headline.source != null && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {String(headline.source)}
                          </p>
                        )}
                      </div>
                      {"sentiment" in headline && headline.sentiment != null && (
                        <Badge variant={getLabelVariant(String(headline.sentiment))}>
                          {String(headline.sentiment)}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                {data.headlines.length === 0 && (
                  <p className="text-muted-foreground text-center py-8">No headlines available</p>
                )}
              </div>
            </CardContent>
          </Card>

          {data.timeline.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sentiment Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.timeline.map((point, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-muted/20"
                    >
                      <span className="text-sm text-muted-foreground">
                        {String(point.date || point.time || `Point ${i + 1}`)}
                      </span>
                      <div className="flex items-center gap-3">
                        {"label" in point && point.label != null && (
                          <Badge variant={getLabelVariant(String(point.label))}>
                            {String(point.label)}
                          </Badge>
                        )}
                        {"score" in point && point.score != null && (
                          <span className="font-medium text-sm">
                            {Number(point.score).toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : null}
    </div>
  );
}
