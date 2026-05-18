"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface Props {
  /** Days back from today (0 = today). Default 119 (~17 weeks). */
  days?: number;
  /** Optional pre-computed map of dateKey (YYYY-MM-DD) → activity 0-4 */
  data?: Record<string, number>;
}

const DAY_LABELS = ["Mon", "Wed", "Fri"];
const MONTH_LABELS = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

function intensityClass(level: number): string {
  if (level <= 0) return "bg-slate-200/60 dark:bg-white/5";
  if (level === 1) return "bg-brand-300/60 dark:bg-brand-700/40";
  if (level === 2) return "bg-brand-400 dark:bg-brand-600";
  if (level === 3) return "bg-brand-500 dark:bg-brand-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]";
  return "bg-gradient-to-br from-brand-500 to-accent-purple shadow-[0_0_10px_rgba(168,85,247,0.6)]";
}

function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function StreakHeatmap({ days = 119, data }: Props) {
  const cells = useMemo(() => {
    // Fill back from today, snap start to Monday for clean weeks.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const list: { date: Date; key: string; level: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = dateKey(d);
      let lvl: number;
      if (data && data[key] !== undefined) {
        lvl = data[key];
      } else {
        // Pseudo-random but stable per day, weighted to mid-levels
        const seed = (d.getDate() * 31 + d.getMonth() * 7 + d.getFullYear()) % 100;
        lvl = seed > 80 ? 0 : seed > 60 ? 1 : seed > 35 ? 2 : seed > 12 ? 3 : 4;
      }
      list.push({ date: d, key, level: lvl });
    }
    return list;
  }, [days, data]);

  // Group into columns (weeks). Pad start so first column starts on Monday.
  const columns = useMemo(() => {
    const first = cells[0];
    // ISO weekday: Mon=1..Sun=7
    const firstDow = ((first.date.getDay() + 6) % 7) + 1;
    const padding = firstDow - 1;
    const padded: ({ key: string; level: number; date: Date } | null)[] = [
      ...Array.from({ length: padding }, () => null),
      ...cells
    ];
    const cols: ({ key: string; level: number; date: Date } | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    return cols;
  }, [cells]);

  // Month labels per column (first column whose first day-of-month appears)
  const monthLabels = useMemo(() => {
    const labels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    columns.forEach((col, ci) => {
      const firstReal = col.find((c) => c !== null);
      if (!firstReal) return;
      const m = firstReal.date.getMonth();
      if (m !== lastMonth) {
        labels.push({ col: ci, label: MONTH_LABELS[m] });
        lastMonth = m;
      }
    });
    return labels;
  }, [columns]);

  return (
    <div className="overflow-x-auto pb-2">
      {/* Months row */}
      <div className="grid pl-8 mb-1.5" style={{ gridTemplateColumns: `repeat(${columns.length}, 14px)`, gap: "3px" }}>
        {columns.map((_, ci) => {
          const lbl = monthLabels.find((l) => l.col === ci);
          return (
            <div key={ci} className="text-[10px] text-slate-500 leading-none h-3">
              {lbl?.label ?? ""}
            </div>
          );
        })}
      </div>
      <div className="flex gap-2">
        {/* Day labels */}
        <div className="flex flex-col justify-between text-[10px] text-slate-500 py-0.5 w-6 leading-none">
          <span></span>
          <span>{DAY_LABELS[0]}</span>
          <span></span>
          <span>{DAY_LABELS[1]}</span>
          <span></span>
          <span>{DAY_LABELS[2]}</span>
          <span></span>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${columns.length}, 14px)`, gap: "3px" }}>
          {columns.map((col, ci) => (
            <div key={ci} className="grid grid-rows-7 gap-[3px]">
              {col.map((cell, ri) =>
                cell ? (
                  <div
                    key={cell.key}
                    title={`${cell.key} · уровень активности ${cell.level}`}
                    className={cn(
                      "w-[14px] h-[14px] rounded-[3px] transition hover:scale-125",
                      intensityClass(cell.level)
                    )}
                  />
                ) : (
                  <div key={`p-${ci}-${ri}`} className="w-[14px] h-[14px]" />
                )
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-1.5 mt-2 text-[11px] text-slate-500">
        Меньше
        {[0, 1, 2, 3, 4].map((l) => (
          <div key={l} className={cn("w-[14px] h-[14px] rounded-[3px]", intensityClass(l))} />
        ))}
        Больше
      </div>
    </div>
  );
}
