"use client";

import Link from "next/link";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { XpBar } from "@/components/xp-bar";
import { LevelBadge } from "@/components/level-badge";
import { useAuth } from "@/lib/store";
import { DAILY_CHALLENGES, BADGES, LESSONS, PROGRESS_DATA } from "@/lib/mock-data";
import {
  Flame,
  Trophy,
  Sparkles,
  ArrowRight,
  Target,
  CheckCircle2,
  Circle,
  TrendingUp
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

export default function DashboardPage() {
  const user = useAuth((s) => s.user);
  const username = user?.username ?? "Freund";
  const xp = user?.xp ?? 1240;
  const streak = user?.streak ?? 7;
  const level = user?.level ?? "B1";
  const nextLevelXp = 2000;

  return (
    <PageShell>
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          Hallo, <span className="neon-text">{username}</span>! 👋
        </h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Готов(а) к новой порции немецкого?
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Stats */}
        <GlassCard className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Твой уровень</div>
              <div className="flex items-center gap-3 mt-1">
                <LevelBadge level={level} className="text-base px-3 py-1.5" />
                <span className="text-2xl font-bold">{xp.toLocaleString()} XP</span>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="chip">
                <Flame className="w-4 h-4 text-amber-500" />
                <span className="font-semibold">{streak}-day streak</span>
              </div>
              <div className="chip">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-semibold">Top 12%</span>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <XpBar current={xp} max={nextLevelXp} label="До следующего уровня" />
          </div>
          <div className="mt-6 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PROGRESS_DATA}>
                <defs>
                  <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="rgba(148,163,184,0.5)" />
                <Tooltip
                  contentStyle={{
                    background: "rgba(15,23,42,0.85)",
                    border: "1px solid rgba(99,102,241,0.4)",
                    borderRadius: 12,
                    color: "white"
                  }}
                />
                <Area type="monotone" dataKey="xp" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#xpGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* AI recommendations */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-neon-gradient flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="font-semibold">AI рекомендует</h2>
          </div>
          <ul className="space-y-2.5 text-sm">
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              Повтори спряжение глаголов в Präsens — у тебя 3 ошибки за неделю.
            </li>
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              Попробуй сценарий «Собеседование» — это твой следующий шаг к B2.
            </li>
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              Выучи 5 слов из категории «Wirtschaft».
            </li>
          </ul>
          <Link href="/chat" className="btn-primary w-full mt-5">
            Начать диалог <ArrowRight className="w-4 h-4" />
          </Link>
        </GlassCard>

        {/* Daily challenges */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <Flame className="w-5 h-5 text-amber-500" />
            <h2 className="font-semibold">Daily Challenges</h2>
          </div>
          <ul className="space-y-3">
            {DAILY_CHALLENGES.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                {c.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-400 shrink-0" />
                )}
                <span
                  className={`flex-1 text-sm ${
                    c.done ? "line-through text-slate-400" : ""
                  }`}
                >
                  {c.title}
                </span>
                <span className="text-xs font-semibold neon-text">+{c.reward} XP</span>
              </li>
            ))}
          </ul>
        </GlassCard>

        {/* Continue learning */}
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-500" />
              <h2 className="font-semibold">Продолжить обучение</h2>
            </div>
            <Link href="/lessons" className="text-sm neon-text font-medium">
              Все уроки →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {LESSONS.slice(0, 4).map((lesson) => (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}`}
                className="glass p-4 hover:scale-[1.01] transition flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <LevelBadge level={lesson.level} />
                  <span className="text-xs text-slate-500">+{lesson.xp} XP</span>
                </div>
                <div className="font-semibold">{lesson.title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                  {lesson.description}
                </div>
              </Link>
            ))}
          </div>
        </GlassCard>

        {/* Badges */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <h2 className="font-semibold">Бейджи</h2>
            </div>
            <span className="text-xs text-slate-500">
              {BADGES.filter((b) => b.earned).length}/{BADGES.length}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {BADGES.map((b) => (
              <div
                key={b.id}
                title={b.description}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-center p-2 transition ${
                  b.earned
                    ? "bg-neon-gradient text-white shadow-glow"
                    : "bg-white/40 dark:bg-white/5 grayscale opacity-50"
                }`}
              >
                <span className="text-2xl">{b.emoji}</span>
                <span className="text-[10px] font-semibold leading-tight">{b.name}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}
