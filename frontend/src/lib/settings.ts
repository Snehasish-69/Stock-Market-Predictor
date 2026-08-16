import { apiFetch } from "./api";
import type { SettingsOut } from "@/types";

export async function getSettings(): Promise<SettingsOut> {
  return apiFetch<SettingsOut>("/users/settings");
}

export async function updateSettings(data: Partial<SettingsOut>): Promise<SettingsOut> {
  return apiFetch<SettingsOut>("/users/settings", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export interface AiStatus {
  llm_connected: boolean;
  model: string;
  provider: string;
}

export async function getAiStatus(): Promise<AiStatus> {
  return apiFetch<AiStatus>("/system/ai-status");
}
