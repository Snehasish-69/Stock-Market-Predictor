"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUp, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { forgotPassword, resetPassword } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { validateEmail, validatePassword } from "@/lib/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset" | "done">("request");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState("");

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      if (res.dev_reset_token) {
        setDevToken(res.dev_reset_token);
        setResetToken(res.dev_reset_token);
      }
      setStep("reset");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError("Request failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const passErr = validatePassword(newPassword);
    if (passErr) {
      setError(passErr);
      return;
    }
    setLoading(true);
    try {
      await resetPassword(resetToken, newPassword);
      setStep("done");
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError("Reset failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="p-2 rounded-xl bg-emerald/10">
              <TrendingUp className="h-6 w-6 text-emerald" />
            </div>
            <span className="font-display font-bold text-2xl text-gradient">AlphaMind AI</span>
          </Link>
          <h1 className="font-display text-2xl font-bold">Reset Password</h1>
        </div>

        <div className="glass rounded-2xl p-8">
          {step === "request" && (
            <form onSubmit={handleRequest} className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Enter your email and we&apos;ll send you a reset link.
              </p>
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}
              <Button type="submit" loading={loading} className="w-full">
                Send Reset Link
              </Button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleReset} className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Enter the reset token and your new password.
              </p>
              {devToken && (
                <div className="p-3 rounded-xl bg-cyan/10 border border-cyan/20 text-cyan text-sm">
                  Dev token: <span className="font-mono">{devToken}</span>
                </div>
              )}
              <Input
                label="Reset Token"
                placeholder="Paste reset token"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                required
              />
              <Input
                label="New Password"
                type="password"
                placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
              />
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  {error}
                </div>
              )}
              <Button type="submit" loading={loading} className="w-full">
                Reset Password
              </Button>
            </form>
          )}

          {step === "done" && (
            <div className="text-center py-4">
              <CheckCircle className="h-12 w-12 text-emerald mx-auto mb-4" />
              <h2 className="font-display text-xl font-bold mb-2">Password Updated</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Your password has been reset successfully.
              </p>
              <Link href="/login">
                <Button className="w-full">Sign In</Button>
              </Link>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-emerald hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
