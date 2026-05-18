import { cn } from "@/lib/utils";
import type { Level } from "@/lib/store";

/**
 * Editorial CEFR badge — single tone per level, no rainbow.
 * Outlined by default; on dark background it becomes a soft pill.
 */
const LEVEL_COLOR: Record<Level, string> = {
  A1: "text-level-a1 ring-level-a1/30 bg-level-a1/8",
  A2: "text-level-a2 ring-level-a2/30 bg-level-a2/8",
  B1: "text-level-b1 ring-level-b1/30 bg-level-b1/8",
  B2: "text-level-b2 ring-level-b2/30 bg-level-b2/8",
  C1: "text-level-c1 ring-level-c1/30 bg-level-c1/8",
  C2: "text-level-c2 ring-level-c2/30 bg-level-c2/8"
};

export function LevelBadge({
  level,
  className,
  solid = false
}: {
  level: Level;
  className?: string;
  /** Filled style — for high-contrast contexts like the marigold accent area. */
  solid?: boolean;
}) {
  if (solid) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider text-white",
          {
            "bg-level-a1": level === "A1",
            "bg-level-a2": level === "A2",
            "bg-level-b1": level === "B1",
            "bg-level-b2": level === "B2",
            "bg-level-c1": level === "C1",
            "bg-level-c2": level === "C2"
          },
          className
        )}
      >
        {level}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-bold tracking-wider ring-1",
        LEVEL_COLOR[level],
        className
      )}
    >
      {level}
    </span>
  );
}
