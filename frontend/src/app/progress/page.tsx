"use client";

import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { XpBar } from "@/components/xp-bar";
import { useAuth } from "@/lib/store";
import { LEADERBOARD, PROGRESS_DATA } from "@/lib/mock-data";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import { Crown, Flame, Target, Trophy } from "lucide-react";

const WEAK_SPOTS = [
  { topic: "Спряжение глаголов в Präsens", errors: 12, level: "A1" as const },
  { topic: "Артикли (der/die/das)", errors: 9, level: "A2" as const },
  { topic: "Перфект с sein/haben", errors: 6, level: "B1" as const },
  { topic: "Падежи: Akkusativ vs Dativ", errors: 5, level: "B1" as const }
];

export default function ProgressPage() {
  const user = useAuth((s) => s.user);

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Прогресс</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Анализ твоего обучения, слабые места и сравнение с другими.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <GlassCard className="lg:col-span-2">
          <h2 className="font-semibold mb-4">XP за неделю</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={PROGRESS_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="rgba(148,163,184,0.5)" />
                <YAxis tick={{ fontSize: 11 }} stroke="rgba(148,163,184,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,23,42,0.85)",
                    border: "1px solid rgba(99,102,241,0.4)",
                    borderRadius: 12,
                    color: "white"
                  }}
                />
                <Bar dataKey="xp" fill="url(#barGrad)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="font-semibold mb-4">Сводка</h2>
          <div className="space-y-4">
            <Stat icon={<Flame className="w-4 h-4 text-amber-500" />} label="Streak" value={`${user?.streak ?? 7} дней`} />
            <Stat icon={<Target className="w-4 h-4 text-brand-500" />} label="Слова" value="124 / 500" />
            <Stat icon={<Trophy className="w-4 h-4 text-yellow-500" />} label="Уроков пройдено" value="18" />
            <div>
              <div className="text-xs text-slate-500 mb-1.5 flex items-center justify-between">
                <span>Уровень</span>
                <LevelBadge level={user?.level ?? "B1"} />
              </div>
              <XpBar current={user?.xp ?? 1240} max={2000} />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <h2 className="font-semibold mb-4">Слабые места (AI анализ)</h2>
          <ul className="space-y-2.5">
            {WEAK_SPOTS.map((w) => (
              <li key={w.topic} className="glass p-3 flex items-center gap-3">
                <LevelBadge level={w.level} />
                <span className="flex-1 text-sm font-medium">{w.topic}</span>
                <span className="text-xs text-rose-500 font-semibold">{w.errors} ошибок</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard>
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Crown className="w-5 h-5 text-yellow-500" /> Лидерборд
          </h2>
          <ul className="space-y-2">
            {LEADERBOARD.map((p) => (
              <li
                key={p.rank}
                className={`flex items-center gap-3 p-2.5 rounded-xl ${
                  p.isYou ? "bg-neon-gradient text-white shadow-glow" : ""
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${
                    p.rank === 1
                      ? "bg-yellow-400 text-yellow-900"
                      : p.rank === 2
                      ? "bg-slate-300 text-slate-800"
                      : p.rank === 3
                      ? "bg-amber-600 text-amber-50"
                      : "bg-white/40 dark:bg-white/10"
                  }`}
                >
                  {p.rank}
                </span>
                <span className="flex-1 text-sm font-medium">{p.name}</span>
                <LevelBadge level={p.level} className="text-[10px] px-1.5 py-0.5" />
                <span className="text-xs font-semibold">{p.xp.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </PageShell>
  );
}

function Stat({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2">
        {icon} {label}
      </span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}
