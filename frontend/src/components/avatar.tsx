import { cn } from "@/lib/utils";

interface Props {
  name?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE = {
  sm: "w-8 h-8 text-sm",
  md: "w-10 h-10 text-base",
  lg: "w-14 h-14 text-lg",
  xl: "w-20 h-20 text-2xl"
};

/**
 * Editorial avatar — solid earth-tone tile with serif initial.
 * Hue derived deterministically from the name, so users keep the same color.
 */
export function Avatar({ name, size = "md", className }: Props) {
  const initial = (name ?? "?").trim().charAt(0).toUpperCase() || "?";
  // Stable hue, but constrained to warm earth tones (20°–60° + 160°–200°)
  const seed = Array.from(name ?? "x").reduce((h, c) => h + c.charCodeAt(0), 0);
  const palette = ["#D97E0F", "#0F8862", "#1F6BAA", "#5848A8", "#9C3D8F", "#3F6B2F", "#B8410E"];
  const bg = palette[seed % palette.length];

  return (
    <div
      className={cn(
        "rounded-md flex items-center justify-center font-display font-semibold text-white shadow-soft",
        SIZE[size],
        className
      )}
      style={{ backgroundColor: bg }}
      aria-hidden
    >
      {initial}
    </div>
  );
}
