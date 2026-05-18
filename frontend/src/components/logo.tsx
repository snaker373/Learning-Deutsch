import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Editorial wordmark.
 * - Compact = symbol only (the marigold "D" mark)
 * - Default = symbol + serif wordmark with eyebrow caption
 */
export function Logo({
  className,
  compact = false
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Learning Deutsch — home"
    >
      {/* Mark */}
      <span className="relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-marigold-500 text-white font-display font-bold text-lg shadow-sm">
        D
        <span
          aria-hidden
          className="absolute -right-0.5 -bottom-0.5 w-1.5 h-1.5 rounded-full bg-ink-900 dark:bg-paper-100"
        />
      </span>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display font-semibold text-[17px] tracking-tight text-ink-800 dark:text-paper-100">
            Learning Deutsch
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-ink-400 dark:text-ink-300">
            AI German Tutor
          </span>
        </span>
      )}
    </Link>
  );
}
