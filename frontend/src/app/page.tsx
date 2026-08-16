"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Brain,
  LineChart,
  Shield,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { startFreeTrial, isTrialUsed } from "@/lib/auth";
import { useAuthStore } from "@/stores/auth-store";

const features = [
  {
    icon: Brain,
    title: "AI Predictions",
    description: "Ensemble ML models forecast trends with confidence scores and explainability.",
  },
  {
    icon: Sparkles,
    title: "Sentiment Analysis",
    description: "Real-time news sentiment gauges and AI-powered market mood tracking.",
  },
  {
    icon: BarChart3,
    title: "Technical Indicators",
    description: "RSI, MACD, Bollinger Bands, and 15+ indicators with interactive charts.",
  },
  {
    icon: LineChart,
    title: "Portfolio Analytics",
    description: "Track holdings, allocation, risk scores, and AI advisor recommendations.",
  },
  {
    icon: Zap,
    title: "Strategy Backtesting",
    description: "Test RSI, MACD, and crossover strategies with equity curves and metrics.",
  },
  {
    icon: Shield,
    title: "Secure & Fast",
    description: "JWT authentication, real-time data, and a polished dark fintech experience.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialError, setTrialError] = useState("");

  const handleStartTrial = async () => {
    if (isTrialUsed()) {
      setTrialError("You've already used your free trial on this device. Create a free account to continue.");
      return;
    }
    setTrialError("");
    setTrialLoading(true);
    try {
      await startFreeTrial();
      await fetchUser();
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof Error && err.message === "TRIAL_USED") {
        setTrialError("You've already used your free trial on this device. Create a free account to continue.");
      } else {
        setTrialError("Could not start trial. Please try again or create an account.");
      }
    } finally {
      setTrialLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 glass-strong border-b border-border">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald/10">
              <TrendingUp className="h-5 w-5 text-emerald" />
            </div>
            <span className="font-display font-bold text-xl text-gradient">AlphaMind AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button size="sm">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-muted-foreground mb-8">
              <Sparkles className="h-4 w-4 text-cyan" />
              AI-Powered Stock Intelligence Platform
            </div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-6">
              <span className="text-gradient">AlphaMind AI</span>
              <br />
              <span className="text-foreground">Trade Smarter,</span>
              <br />
              <span className="text-muted-foreground">Not Harder</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Harness ensemble machine learning, real-time sentiment analysis, and advanced
              technical indicators to make data-driven investment decisions.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                className="w-full sm:w-auto"
                loading={trialLoading}
                onClick={handleStartTrial}
              >
                Start Free Trial
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Sign In to Dashboard
                </Button>
              </Link>
            </div>
            {trialError && (
              <p className="mt-4 text-sm text-amber-400 max-w-md mx-auto">
                {trialError}{" "}
                <Link href="/register" className="text-emerald hover:underline font-medium">
                  Get Started →
                </Link>
              </p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Free trial includes full dashboard access with demo portfolio — one time per device
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto"
          >
            {[
              { label: "ML Models", value: "5+" },
              { label: "Indicators", value: "15+" },
              { label: "Strategies", value: "5" },
              { label: "Real-time", value: "24/7" },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-2xl p-6 text-center">
                <p className="font-display text-3xl font-bold text-gradient">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to Win
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              A complete suite of AI tools designed for modern investors and traders.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass rounded-2xl p-6 hover:border-emerald/20 transition-all duration-300 group"
                >
                  <div className="p-3 rounded-xl bg-emerald/10 group-hover:bg-emerald/20 transition-colors mb-4">
                    <Icon className="h-6 w-6 text-emerald" />
                  </div>
                  <h3 className="font-display text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto glass rounded-3xl p-12 text-center glow-emerald">
          <h2 className="font-display text-3xl font-bold mb-4">
            Ready to Elevate Your Trading?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join AlphaMind AI and access AI predictions, sentiment analysis, and portfolio tools.
          </p>
          <Link href="/register">
            <Button size="lg">
              Create Free Account
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald" />
            <span className="font-display font-bold text-gradient">AlphaMind AI</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 AlphaMind AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
