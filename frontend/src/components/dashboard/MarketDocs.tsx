"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Brain, ChevronDown, LineChart, Shield, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const DOCS = [
  {
    id: "overview",
    icon: BookOpen,
    title: "Platform Overview",
    content:
      "AlphaMind AI combines real-time market data, machine learning predictions, and sentiment analysis into one dashboard. Use the sidebar to navigate between stocks, technical analysis, portfolio tracking, and AI-powered insights.",
  },
  {
    id: "predictions",
    icon: Brain,
    title: "AI Predictions",
    content:
      "The AI Predict module uses an ensemble of Random Forest, XGBoost, LightGBM, and LSTM models to forecast bullish, bearish, or sideways trends. Each prediction includes confidence scores, feature importance, and a plain-English explanation of why the model made that call.",
  },
  {
    id: "technical",
    icon: LineChart,
    title: "Technical Analysis",
    content:
      "Access 10+ indicators including RSI, MACD, EMA/SMA crossovers, Bollinger Bands, VWAP, ATR, ADX, and Stochastic RSI. Support and resistance levels are calculated automatically for any symbol you search.",
  },
  {
    id: "sentiment",
    icon: Sparkles,
    title: "News Sentiment",
    content:
      "FinBERT-powered sentiment analysis scans financial headlines and scores them positive, neutral, or negative. The timeline view shows how sentiment has shifted over recent trading sessions.",
  },
  {
    id: "disclaimer",
    icon: Shield,
    title: "Risk Disclaimer",
    content:
      "AlphaMind AI is an educational and research tool. It does not provide financial advice. All predictions and insights are for informational purposes only. Always conduct your own due diligence before making investment decisions.",
  },
];

export function MarketDocs() {
  const [expanded, setExpanded] = useState<string>("overview");

  return (
    <Card hover>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan/10">
            <BookOpen className="h-5 w-5 text-cyan" />
          </div>
          <div>
            <CardTitle>Documentation</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">Learn how to use AlphaMind AI</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {DOCS.map((doc) => {
          const Icon = doc.icon;
          const isOpen = expanded === doc.id;
          return (
            <div key={doc.id} className="rounded-xl border border-border/60 overflow-hidden">
              <button
                onClick={() => setExpanded(isOpen ? "" : doc.id)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-emerald shrink-0" />
                  <span className="text-sm font-medium">{doc.title}</span>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform duration-200",
                    isOpen && "rotate-180"
                  )}
                />
              </button>
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-3">
                      {doc.content}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
