"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

interface Props extends HTMLMotionProps<"div"> {
  variant?: "default" | "strong";
  glow?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, Props>(
  ({ className, variant = "default", glow, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={cn(
          variant === "strong" ? "glass-strong" : "glass",
          "p-6",
          glow && "shadow-glow",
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
