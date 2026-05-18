"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface Props extends HTMLMotionProps<"div"> {
  /** "default" — flat editorial paper card. "strong" — slightly raised. */
  variant?: "default" | "strong";
  /** Adds a marigold focus glow ring. */
  glow?: boolean;
}

/**
 * Editorial card. The component name is preserved for backward-compat with
 * existing pages — the visual identity is now flat paper with a hairline
 * border and soft shadow, not glassmorphism.
 */
export const GlassCard = forwardRef<HTMLDivElement, Props>(
  ({ className, variant = "default", glow, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "bg-paper-50 dark:bg-ink-800",
          "border border-ink-900/10 dark:border-white/10",
          variant === "strong"
            ? "shadow-lift dark:shadow-crisp-dark"
            : "shadow-soft dark:shadow-crisp-dark",
          "rounded-xl p-5 sm:p-6",
          glow && "ring-2 ring-marigold-500/20",
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);
GlassCard.displayName = "GlassCard";
