import { cn, levelToColor } from "@/lib/utils";
import type { Level } from "@/lib/store";

export function LevelBadge({ level, className }: { level: Level; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold text-white bg-gradient-to-r shadow-md",
        levelToColor(level),
        className
      )}
    >
      {level}
    </span>
  );
}
