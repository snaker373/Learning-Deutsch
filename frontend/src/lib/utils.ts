import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function levelToColor(level: string): string {
  const map: Record<string, string> = {
    A1: "from-emerald-400 to-teal-500",
    A2: "from-teal-400 to-sky-500",
    B1: "from-sky-400 to-indigo-500",
    B2: "from-indigo-400 to-violet-500",
    C1: "from-violet-400 to-fuchsia-500",
    C2: "from-fuchsia-400 to-pink-500"
  };
  return map[level] ?? "from-brand-400 to-accent-purple";
}
