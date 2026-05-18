"use client";

import Link from "next/link";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { XpBar } from "@/components/xp-bar";
import { LevelBadge } from "@/components/level-badge";
import { WordOfDay } from "@/components/word-of-day";
import { Counter } from "@/components/counter";
import { Avatar } from "@/components/avatar";
import { useAuth } from "@/lib/store";
import {
  DAILY_CHALLENGES,
  ACHIEVEMENTS,
  LESSONS,
  PROGRESS_DATA,
  RARITY_STYLES
} from "@/lib/mock-data";
import {
  Flame,
  Trophy,
  Sparkles,
  ArrowRight,
  Target,
  CheckCircle2,
  Circle,
  TrendingUp,
  BookOpen,
  BookOpenCheck,
  Mic,
  Zap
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

  const earnedAchievements = ACHIEVEMENTS.filter((a) => a.earned).slice(0, 6);

  return (
    <PageShell>
      {/* Greeting */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Avatar name={username} size="lg" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Hallo, <span className="neon-text">{username}</span>! 👋
            </h1>
            <p className="text-slate-600 dark:text-slate-300 mt-0.5 text-sm sm:text-base">
              Готов(а) к новой порции немецкого?
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/chat" className="btn-primary text-sm">
            <Sparkles className="w-4 h-4" /> Поговорить с AI
          </Link>
          <Link href="/lessons" className="btn-ghost text-sm">
            <BookOpen className="w-4 h-4" /> Урок
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Hero stats */}
        <GlassCard className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Твой уровень</div>
              <div className="flex items-center gap-3 mt-1">
                <LevelBadge level={level} className="text-base px-3 py-1.5" />
                <span className="text-2xl font-bold">
                  <Counter to={xp} /> XP
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="chip">
                <Flame className="w-4 h-4 text-amber-500" />
                <span className="font-semibold">
                  <Counter to={streak} />-day streak
                </span>
              </div>
              <div className="chip">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="font-semibold">Top 12%</span>
              </div>
              <div className="chip">
                <Zap className="w-4 h-4 text-violet-500" />
                <span className="font-semibold">{earnedAchievements.length} наград</span>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <XpBar current={xp} max={nextLevelXp} label="До следующего уровня" />
          </div>
          <div className="mt-6 h-44">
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
        <GlassCard className="relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-neon-gradient opacity-20 blur-3xl pointer-events-none" />
          <div className="flex items-center gap-2 mb-3 relative">
            <div className="w-8 h-8 rounded-lg bg-neon-gradient flex items-center justify-center text-white shadow-glow">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="font-semibold">AI рекомендует</h2>
          </div>
          <ul className="space-y-2.5 text-sm relative">
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              <span>Повтори спряжение глаголов в Präsens — у тебя 3 ошибки за неделю.</span>
            </li>
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              <span>Попробуй сценарий <b>«Собеседование»</b> — это твой следующий шаг к B2.</span>
            </li>
            <li className="flex gap-2">
              <Target className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
              <span>Выучи 5 слов из категории <b>«Wirtschaft»</b>.</span>
            </li>
          </ul>
          <Link href="/chat" className="btn-primary w-full mt-5 relative">
            Начать диалог <ArrowRight className="w-4 h-4" />
          </Link>
        </GlassCard>

        {/* Word of the day */}
        <WordOfDay />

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
          <div className="mt-4 pt-4 border-t border-slate-200/50 dark:border-white/5 grid grid-cols-4 gap-2 text-center">
            <Link href="/chat" className="glass !p-2 hover:scale-105 transition">
              <Sparkles className="w-4 h-4 mx-auto text-brand-500" />
              <span className="text-[10px] block mt-1">Chat</span>
            </Link>
            <Link href="/dictionary" className="glass !p-2 hover:scale-105 transition">
              <BookOpenCheck className="w-4 h-4 mx-auto text-violet-500" />
              <span className="text-[10px] block mt-1">Dict</span>
            </Link>
            <Link href="/speaking" className="glass !p-2 hover:scale-105 transition">
              <Mic className="w-4 h-4 mx-auto text-rose-500" />
              <span className="text-[10px] block mt-1">Speak</span>
            </Link>
            <Link href="/lessons" className="glass !p-2 hover:scale-105 transition">
              <BookOpen className="w-4 h-4 mx-auto text-emerald-500" />
              <span className="text-[10px] block mt-1">Lessons</span>
            </Link>
          </div>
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
                className="glass p-4 hover:scale-[1.01] hover:-translate-y-0.5 transition flex flex-col gap-2"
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

        {/* Achievements */}
        <GlassCard>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <h2 className="font-semibold">Награды</h2>
            </div>
            <Link href="/achievements" className="text-xs neon-text font-medium">
              Все →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {ACHIEVEMENTS.slice(0, 6).map((b) => {
              const r = RARITY_STYLES[b.rarity];
              return (
                <div
                  key={b.id}
                  title={`${b.description}${b.progressLabel ? ` · ${b.progressLabel}` : ""}`}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 text-center p-2 transition ring-1 ${r.ring} ${
                    b.earned
                      ? "bg-neon-gradient text-white shadow-glow"
                      : `${r.bg} grayscale opacity-60 hover:opacity-100`
                  }`}
                >
                  <span className="text-2xl">{b.emoji}</span>
                  <span className="text-[9px] font-semibold leading-tight">{b.name}</span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}
