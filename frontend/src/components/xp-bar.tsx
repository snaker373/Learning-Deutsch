"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  current: number;
  max: number;
  label?: string;
  className?: string;
}

/**
 * Editorial XP bar — thin line with a marigold fill.
 * No shimmer; the focus is on the typography around it.
 */
export function XpBar({ current, max, label, className }: Props) {
  const pct = Math.min(100, Math.round((current / max) * 100));
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="label-eyebrow">{label}</span>
          <span className="text-xs font-mono text-ink-500 dark:text-ink-300 tabular-nums">
            {current.toLocaleString()} / {max.toLocaleString()}
          </span>
        </div>
      )}
      <div className="h-[3px] rounded-full bg-ink-900/8 dark:bg-white/8 overflow-hidden">
        <motion.div
          className="h-full bg-marigold-500"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </div>
    </div>
  );
}
