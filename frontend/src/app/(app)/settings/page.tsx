"use client";

import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Bell,
  Brain,
  Clock,
  DollarSign,
  Globe,
  Info,
  Moon,
  Save,
  Sun,
  User,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getSettings, updateSettings, getAiStatus } from "@/lib/settings";
import { useTheme } from "@/providers/theme-provider";
import { useAuthStore } from "@/stores/auth-store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import type { SettingsOut, User as UserType } from "@/types";

type Tab = "profile" | "general" | "about";

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "general", label: "General", icon: Globe },
  { id: "about", label: "About", icon: Info },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>("profile");
  const { theme, setTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: getSettings,
  });

  const { data: aiStatus } = useQuery({
    queryKey: ["ai-status"],
    queryFn: getAiStatus,
  });

  const [profileForm, setProfileForm] = useState({ full_name: "" });
  const [generalForm, setGeneralForm] = useState<Partial<SettingsOut>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) setProfileForm({ full_name: user.full_name || "" });
  }, [user]);

  useEffect(() => {
    if (settings) setGeneralForm(settings);
  }, [settings]);

  const profileMutation = useMutation({
    mutationFn: (data: { full_name: string }) =>
      apiFetch<UserType>("/auth/me", { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: (updated) => {
      setUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const settingsMutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: (updated) => {
      queryClient.setQueryData(["settings"], updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    profileMutation.mutate({ full_name: profileForm.full_name });
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    settingsMutation.mutate(generalForm);
  };

  return (
    <div className="space-y-6 lg:space-y-8 max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1.5">Manage your account, preferences, and app information</p>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
                tab === t.id
                  ? "bg-emerald/15 text-emerald border border-emerald/25"
                  : "bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {saved && (
        <div className="p-3 rounded-xl bg-emerald/10 border border-emerald/20 text-emerald text-sm">
          Settings saved successfully.
        </div>
      )}

      {tab === "profile" && (
        <Card hover>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your profile details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <Input
                label="Full Name"
                value={profileForm.full_name}
                onChange={(e) => setProfileForm({ full_name: e.target.value })}
                placeholder="Your name"
              />
              <Input label="Email" value={user?.email || ""} disabled />
              <Input label="Username" value={user?.username || ""} disabled />
              <p className="text-xs text-muted-foreground">
                Email and username cannot be changed after registration.
              </p>
              <Button type="submit" loading={profileMutation.isPending}>
                <Save className="h-4 w-4" />
                Save Profile
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tab === "general" && (
        <div className="space-y-6">
          <Card hover>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Choose your preferred color theme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setTheme("dark");
                    setGeneralForm((f) => ({ ...f, theme: "dark" }));
                  }}
                  className={cn(
                    "p-5 rounded-2xl border-2 transition-all text-left",
                    theme === "dark"
                      ? "border-emerald bg-emerald/10"
                      : "border-border hover:border-emerald/30 bg-muted/20"
                  )}
                >
                  <Moon className="h-6 w-6 text-emerald mb-3" />
                  <p className="font-semibold">Dark Theme</p>
                  <p className="text-xs text-muted-foreground mt-1">Default — easy on the eyes</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTheme("light");
                    setGeneralForm((f) => ({ ...f, theme: "light" }));
                  }}
                  className={cn(
                    "p-5 rounded-2xl border-2 transition-all text-left",
                    theme === "light"
                      ? "border-emerald bg-emerald/10"
                      : "border-border hover:border-emerald/30 bg-muted/20"
                  )}
                >
                  <Sun className="h-6 w-6 text-amber-400 mb-3" />
                  <p className="font-semibold">Light Theme</p>
                  <p className="text-xs text-muted-foreground mt-1">Clean white interface</p>
                </button>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>AI Assistant</CardTitle>
              <CardDescription>LLM connection status for the chatbot</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-border/50">
                <div>
                  <p className="text-sm font-medium">LLM Status</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {aiStatus?.llm_connected
                      ? `Connected — ${aiStatus.model}`
                      : "Not connected — using rule-based fallback"}
                  </p>
                </div>
                <Badge variant={aiStatus?.llm_connected ? "success" : "warning"}>
                  {aiStatus?.llm_connected ? "Active" : "Offline"}
                </Badge>
              </div>
              {!aiStatus?.llm_connected && (
                <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
                  To enable richer AI responses, add your <code className="text-emerald">LLM_API_KEY</code> to
                  the backend <code className="text-emerald">.env</code> file and restart the server.
                  Supports OpenAI, Groq, Together, and other OpenAI-compatible APIs.
                </p>
              )}
            </CardContent>
          </Card>

          <Card hover>
            <CardHeader>
              <CardTitle>Trading Preferences</CardTitle>
              <CardDescription>Default options for charts and AI predictions</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-muted-foreground text-sm">Loading...</p>
              ) : (
                <form onSubmit={handleSaveGeneral} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                        Default Timeframe
                      </label>
                      <select
                        value={generalForm.default_timeframe || "1D"}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, default_timeframe: e.target.value }))
                        }
                        className="w-full px-4 py-3 rounded-xl bg-white/90 border border-border/80 text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
                      >
                        {["1D", "1W", "1M", "3M", "6M", "1Y"].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                        Preferred AI Model
                      </label>
                      <select
                        value={generalForm.preferred_model || "ensemble"}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, preferred_model: e.target.value }))
                        }
                        className="w-full px-4 py-3 rounded-xl bg-white/90 border border-border/80 text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
                      >
                        <option value="ensemble">Ensemble</option>
                        <option value="xgboost">XGBoost</option>
                        <option value="lightgbm">LightGBM</option>
                        <option value="random_forest">Random Forest</option>
                        <option value="lstm">LSTM</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                        Currency
                      </label>
                      <select
                        value={generalForm.currency || "USD"}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, currency: e.target.value }))
                        }
                        className="w-full px-4 py-3 rounded-xl bg-white/90 border border-border/80 text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="INR">INR (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground block mb-1.5">
                        Timezone
                      </label>
                      <select
                        value={generalForm.timezone || "UTC"}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, timezone: e.target.value }))
                        }
                        className="w-full px-4 py-3 rounded-xl bg-white/90 border border-border/80 text-black focus:outline-none focus:ring-2 focus:ring-emerald/40"
                      >
                        <option value="UTC">UTC</option>
                        <option value="America/New_York">Eastern (US)</option>
                        <option value="America/Chicago">Central (US)</option>
                        <option value="America/Los_Angeles">Pacific (US)</option>
                        <option value="Europe/London">London</option>
                        <option value="Asia/Kolkata">India (IST)</option>
                        <option value="Asia/Tokyo">Tokyo</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-border/50 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Bell className="h-5 w-5 text-emerald" />
                        <div>
                          <p className="text-sm font-medium">Email Alerts</p>
                          <p className="text-xs text-muted-foreground">Receive email notifications</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={generalForm.email_alerts ?? true}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, email_alerts: e.target.checked }))
                        }
                        className="h-5 w-5 rounded accent-emerald"
                      />
                    </label>
                    <label className="flex items-center justify-between p-4 rounded-xl bg-muted/20 border border-border/50 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Brain className="h-5 w-5 text-cyan" />
                        <div>
                          <p className="text-sm font-medium">AI Alerts</p>
                          <p className="text-xs text-muted-foreground">AI-powered watchlist alerts</p>
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={generalForm.ai_alerts ?? true}
                        onChange={(e) =>
                          setGeneralForm((f) => ({ ...f, ai_alerts: e.target.checked }))
                        }
                        className="h-5 w-5 rounded accent-emerald"
                      />
                    </label>
                  </div>

                  <Button type="submit" loading={settingsMutation.isPending}>
                    <Save className="h-4 w-4" />
                    Save Preferences
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "about" && (
        <div className="space-y-6">
          <Card hover>
            <CardHeader>
              <CardTitle>About AlphaMind AI</CardTitle>
              <CardDescription>Stock Intelligence Platform v1.0.0</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
              <p>
                AlphaMind AI is an AI-powered stock intelligence platform that combines machine learning,
                technical analysis, news sentiment, and portfolio analytics into a single dashboard.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                  <DollarSign className="h-5 w-5 text-emerald mb-2" />
                  <p className="font-medium text-foreground">Market Data</p>
                  <p className="text-xs mt-1">Real-time quotes via Yahoo Finance</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                  <Brain className="h-5 w-5 text-cyan mb-2" />
                  <p className="font-medium text-foreground">AI Engine</p>
                  <p className="text-xs mt-1">Ensemble ML + LLM explanations</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                  <Clock className="h-5 w-5 text-emerald mb-2" />
                  <p className="font-medium text-foreground">Built With</p>
                  <p className="text-xs mt-1">Next.js, FastAPI, PostgreSQL/SQLite</p>
                </div>
                <div className="p-4 rounded-xl bg-muted/20 border border-border/50">
                  <Info className="h-5 w-5 text-amber-400 mb-2" />
                  <p className="font-medium text-foreground">License</p>
                  <p className="text-xs mt-1">MIT — Educational & research use</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risk Disclaimer</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AlphaMind AI does not provide financial advice. All predictions, insights, and analysis
                are for informational and educational purposes only. Past performance does not guarantee
                future results. Always conduct your own research and consult a licensed financial advisor
                before making investment decisions.
              </p>
              <Badge variant="warning" className="mt-4">Not Financial Advice</Badge>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
