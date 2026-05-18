import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 group", className)}>
      <span className="relative w-9 h-9 rounded-xl bg-neon-gradient shadow-glow flex items-center justify-center font-bold text-white text-lg">
        D
        <span className="absolute -inset-1 rounded-xl bg-neon-gradient opacity-30 blur-md group-hover:opacity-60 transition" />
      </span>
      {!compact && (
        <span className="font-semibold text-lg tracking-tight">
          <span className="neon-text">Learning</span>
          <span className="text-slate-700 dark:text-slate-100"> Deutsch</span>
        </span>
      )}
    </Link>
  );
}
