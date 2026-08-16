"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { registerAccount } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { validateEmail, validatePassword, getPasswordStrength } from "@/lib/validation";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: "",
    username: "",
    password: "",
    full_name: "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const passwordStrength = getPasswordStrength(form.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const errors: Record<string, string> = {};
    const emailErr = validateEmail(form.email);
    if (emailErr) errors.email = emailErr;
    const passErr = validatePassword(form.password);
    if (passErr) errors.password = passErr;
    if (!form.username.trim()) errors.username = "Username is required";
    else if (form.username.trim().length < 3) errors.username = "Username must be at least 3 characters";
    else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) errors.username = "Username can only contain letters, numbers, and underscores";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setLoading(true);
    try {
      const email = form.email.trim().toLowerCase();
      await registerAccount({
        ...form,
        email,
        username: form.username.trim(),
      });
      router.push(`/login?registered=1&email=${encodeURIComponent(email)}`);
    } catch (err) {
      if (err instanceof ApiError) {
        const detail = String(err.detail);
        if (detail.toLowerCase().includes("already exists") || detail.toLowerCase().includes("already registered")) {
          setError(
            "An account with this email already exists. Please sign in with your existing credentials instead of registering again."
          );
        } else {
          setError(detail);
        }
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-emerald/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-cyan/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="p-2.5 rounded-xl bg-emerald/10 ring-1 ring-emerald/20">
              <TrendingUp className="h-6 w-6 text-emerald" />
            </div>
            <span className="font-display font-bold text-2xl text-gradient">AlphaMind AI</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Get Started</h1>
          <p className="text-muted-foreground mt-2">Create your account — then sign in anytime with the same email</p>
        </div>

        <div className="glass-strong rounded-2xl p-6 sm:p-8 shadow-xl shadow-black/20">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Full Name"
              placeholder="John Doe"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            />
            <Input
              label="Username"
              placeholder="johndoe"
              value={form.username}
              onChange={(e) => {
                setForm({ ...form, username: e.target.value });
                if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: "" }));
              }}
              error={fieldErrors.username}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="name@company.com"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
              }}
              error={fieldErrors.email}
              required
            />
            <div className="space-y-2">
              <Input
                label="Password"
                type="password"
                placeholder="Min. 8 chars, upper, lower, number, symbol"
                value={form.password}
                onChange={(e) => {
                  setForm({ ...form, password: e.target.value });
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
                }}
                error={fieldErrors.password}
                required
              />
              {form.password && (
                <div className="space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors",
                          i <= passwordStrength.score ? passwordStrength.color : "bg-muted/50"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Strength: <span className="text-foreground">{passwordStrength.label}</span>
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                {error}
                {error.includes("already exists") && (
                  <Link href={`/login?email=${encodeURIComponent(form.email)}`} className="block mt-2 text-emerald hover:underline font-medium">
                    Go to Sign In →
                  </Link>
                )}
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-emerald hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
