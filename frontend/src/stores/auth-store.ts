import { create } from "zustand";
import type { User } from "@/types";
import { getMe, logout as authLogout, isTrialUserEmail } from "@/lib/auth";
import { getAccessToken } from "@/lib/api";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  fetchUser: () => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  fetchUser: async () => {
    try {
      const user = await getMe();
      if (typeof window !== "undefined" && !isTrialUserEmail(user.email)) {
        localStorage.removeItem("alphamind_trial_mode");
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  logout: async () => {
    await authLogout();
    set({ user: null, isAuthenticated: false });
  },

  initialize: async () => {
    const token = getAccessToken();
    if (!token) {
      set({ isLoading: false, isAuthenticated: false });
      return;
    }
    try {
      const user = await getMe();
      if (typeof window !== "undefined" && !isTrialUserEmail(user.email)) {
        localStorage.removeItem("alphamind_trial_mode");
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
