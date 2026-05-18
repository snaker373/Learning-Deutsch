"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Props {
  current: number;
  max: number;
  label?: string;
  className?: string;
}

export function XpBar({ current, max, label, className }: Props) {
  const pct = Math.min(100, Math.round((current / max) * 100));
  return (
    <div className={cn("w-full", className)}>
      {label && (
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>{label}</span>
          <span>
            {current} / {max} XP
          </span>
        </div>
      )}
      <div className="h-2.5 rounded-full bg-slate-200/70 dark:bg-white/5 overflow-hidden">
        <motion.div
          className="h-full bg-neon-gradient relative"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.4),transparent)] bg-[length:200%_100%] animate-shimmer" />
        </motion.div>
      </div>
    </div>
  );
}
