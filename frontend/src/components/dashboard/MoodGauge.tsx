"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

interface MoodGaugeProps {
  mood: string;
  score: number;
  loading?: boolean;
}

export function MoodGauge({ mood, score, loading }: MoodGaugeProps) {
  if (loading) {
    return (
      <div className="glass rounded-2xl p-6 space-y-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full rounded-full" />
      </div>
    );
  }

  const normalizedScore = Math.min(Math.max(score, 0), 100);
  const rotation = (normalizedScore / 100) * 180 - 90;

  const moodColor =
    mood.toLowerCase().includes("bull") || normalizedScore > 60
      ? "text-emerald"
      : mood.toLowerCase().includes("bear") || normalizedScore < 40
        ? "text-[var(--danger-text)]"
        : "text-cyan";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-2xl p-6"
    >
      <h3 className="font-display text-lg font-semibold mb-4">AI Market Mood</h3>
      <div className="flex flex-col items-center">
        <div className="relative w-48 h-24">
          <div
            className="absolute inset-0 rounded-t-full"
            style={{
              background: "conic-gradient(from 180deg, #F87171 0deg, #FBBF24 90deg, #10B981 180deg)",
            }}
          />
          <div className="absolute inset-2 rounded-t-full bg-[var(--gauge-inner)] border border-[var(--border)]" />
          <motion.div
            className="absolute bottom-0 left-1/2 z-10 h-[4.25rem] w-1 -translate-x-1/2 origin-bottom rounded-full bg-[var(--gauge-needle)]"
            style={{ rotate: `${rotation}deg` }}
            initial={{ rotate: -90 }}
            animate={{ rotate: rotation }}
            transition={{ type: "spring", stiffness: 60 }}
          />
          <div className="absolute bottom-0 left-1/2 z-20 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-[var(--gauge-inner)] bg-[var(--gauge-needle)]" />
        </div>

        <div className="mt-6 text-center">
          <p className={cn("font-display text-2xl font-bold capitalize", moodColor)}>
            {mood}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Confidence: {normalizedScore.toFixed(0)}%
          </p>
        </div>
      </div>
    </motion.div>
  );
}
