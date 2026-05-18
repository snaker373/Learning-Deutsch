"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Level = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface User {
  id: string;
  email: string;
  username: string;
  level: Level;
  xp: number;
  streak: number;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  addXp: (amount: number) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("ld_token", token);
        }
        set({ token, user });
      },
      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("ld_token");
        }
        set({ token: null, user: null });
      },
      addXp: (amount) => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, xp: u.xp + amount } });
      }
    }),
    { name: "ld-auth" }
  )
);
