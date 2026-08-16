import { apiFetch, clearTokens, setTokens } from "./api";
import type {
  TokenResponse,
  User,
  UserLogin,
  UserRegister,
} from "@/types";

const TRIAL_USED_KEY = "alphamind_trial_used";

export async function login(credentials: UserLogin): Promise<TokenResponse> {
  const data = await apiFetch<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
  setTokens(data.access_token, data.refresh_token);
  if (typeof window !== "undefined") {
    localStorage.removeItem("alphamind_trial_mode");
  }
  return data;
}

/** Register account — does NOT log in; user should sign in after. */
export async function registerAccount(payload: UserRegister): Promise<void> {
  await apiFetch<TokenResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function startFreeTrial(): Promise<TokenResponse> {
  if (typeof window !== "undefined" && localStorage.getItem(TRIAL_USED_KEY)) {
    throw new Error("TRIAL_USED");
  }
  const data = await apiFetch<TokenResponse>("/auth/start-trial", {
    method: "POST",
    body: JSON.stringify({}),
  });
  setTokens(data.access_token, data.refresh_token);
  if (typeof window !== "undefined") {
    localStorage.setItem(TRIAL_USED_KEY, "1");
    localStorage.setItem("alphamind_trial_mode", "1");
  }
  return data;
}

export function isTrialUsed(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(TRIAL_USED_KEY);
}

export function isTrialSession(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("alphamind_trial_mode");
}

export function isTrialUserEmail(email?: string | null): boolean {
  return !!email && email.endsWith("@trial.alphamind.ai");
}

export async function logout(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("alphamind_trial_mode");
  }
  clearTokens();
}

export async function getMe(): Promise<User> {
  return apiFetch<User>("/auth/me");
}

export async function forgotPassword(email: string): Promise<{ message: string; dev_reset_token?: string }> {
  return apiFetch("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
  return apiFetch("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
}
