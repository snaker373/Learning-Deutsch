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

export function Avatar({ name, size = "md", className }: Props) {
  const initial = (name ?? "?").trim().charAt(0).toUpperCase() || "?";
  // Stable hue from name
  const hue =
    Array.from(name ?? "x").reduce((h, c) => h + c.charCodeAt(0), 0) % 360;
  const grad = `linear-gradient(135deg, hsl(${hue}, 80%, 60%), hsl(${(hue + 60) % 360}, 80%, 55%))`;

  return (
    <div
      className={cn(
        "rounded-2xl flex items-center justify-center font-bold text-white shadow-glow",
        SIZE[size],
        className
      )}
      style={{ background: grad }}
    >
      {initial}
    </div>
  );
}
