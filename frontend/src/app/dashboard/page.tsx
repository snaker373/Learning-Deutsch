"use client";

import Link from "next/link";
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
  PROGRESS_DATA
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
  ArrowUpRight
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
      {/* ========== Greeting strip ========== */}
      <header className="flex items-end justify-between gap-6 flex-wrap mb-10 pb-8 border-b border-ink-900/10 dark:border-white/8">
        <div className="flex items-center gap-5">
          <Avatar name={username} size="xl" />
          <div>
            <span className="label-eyebrow">{new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}</span>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05]">
              Hallo, <span className="italic text-marigold-500">{username}</span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/chat" className="btn-primary">
            <Sparkles className="w-4 h-4" /> Поговорить с AI
          </Link>
          <Link href="/dictionary" className="btn-ghost">
            <BookOpenCheck className="w-4 h-4" /> Словарь
          </Link>
        </div>
      </header>

      {/* ========== Big stats ========== */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-ink-900/10 dark:bg-white/8 border border-ink-900/10 dark:border-white/8 rounded-xl overflow-hidden mb-10">
        <Stat
          eyebrow="Уровень"
          value={level}
          serif
          accent
        />
        <Stat
          eyebrow="Опыт"
          valueNode={<Counter to={xp} />}
          unit="XP"
        />
        <Stat
          eyebrow="Streak"
          valueNode={<Counter to={streak} />}
          unit="дней"
          icon={<Flame className="w-4 h-4 text-marigold-500" />}
        />
        <Stat
          eyebrow="Ранг"
          value="Top 12%"
          icon={<Trophy className="w-4 h-4 text-marigold-500" />}
        />
      </section>

      {/* ========== Two-column layout ========== */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* ============ Left column ============ */}
        <div className="lg:col-span-2 space-y-6">
          {/* XP chart card */}
          <article className="surface !p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="label-eyebrow">Прогресс за неделю</span>
              <Link
                href="/progress"
                className="text-[12px] text-ink-500 dark:text-ink-300 inline-flex items-center gap-1 hover:text-marigold-500 transition"
              >
                Все графики <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="rule-accent mb-5" />

            <XpBar current={xp} max={nextLevelXp} label="До следующего уровня" />

            <div className="mt-6 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={PROGRESS_DATA} margin={{ left: -10, top: 10 }}>
                  <defs>
                    <linearGradient id="xpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#D97E0F" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#D97E0F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(28,27,26,0.08)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "rgb(var(--fg-mute))" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgb(var(--surface))",
                      border: "1px solid rgb(var(--line))",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "rgb(var(--fg))"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="xp"
                    stroke="#D97E0F"
                    strokeWidth={2}
                    fill="url(#xpGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </article>

          {/* Continue learning */}
          <article className="surface !p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="label-eyebrow inline-flex items-center gap-2">
                <TrendingUp className="w-3.5 h-3.5 text-marigold-500" />
                Продолжить обучение
              </span>
              <Link href="/lessons" className="btn-link text-sm">
                Все уроки
              </Link>
            </div>
            <div className="rule-accent mb-5" />

            <div className="grid sm:grid-cols-2 gap-3">
              {LESSONS.slice(0, 4).map((lesson) => (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}`}
                  className="group block p-4 rounded-lg border border-ink-900/10 dark:border-white/8 hover:border-marigold-500/40 hover:bg-paper-100/50 dark:hover:bg-ink-700/50 transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <LevelBadge level={lesson.level} />
                    <span className="font-mono text-[11px] text-ink-500 dark:text-ink-300">
                      +{lesson.xp} XP
                    </span>
                  </div>
                  <div className="font-display text-lg font-semibold leading-tight group-hover:text-marigold-500 transition">
                    {lesson.title}
                  </div>
                  <div className="mt-1 text-xs text-ink-500 dark:text-ink-300 line-clamp-1">
                    {lesson.description}
                  </div>
                </Link>
              ))}
            </div>
          </article>
        </div>

        {/* ============ Right column ============ */}
        <div className="space-y-6">
          {/* AI recommendations */}
          <article className="surface !p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1 h-full bg-marigold-500" />
            <span className="label-eyebrow inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
              AI рекомендует
            </span>
            <div className="rule-accent my-3" />

            <ul className="space-y-3 text-sm">
              <Recommendation>
                Повтори спряжение глаголов в Präsens — у тебя 3 ошибки за неделю.
              </Recommendation>
              <Recommendation>
                Попробуй сценарий <b>«Собеседование»</b> — следующий шаг к B2.
              </Recommendation>
              <Recommendation>
                Выучи 5 слов из категории <b>«Wirtschaft»</b>.
              </Recommendation>
            </ul>

            <Link href="/chat" className="btn-primary w-full mt-5 !py-2.5">
              Начать диалог <ArrowRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Word of the day */}
          <WordOfDay />

          {/* Daily challenges */}
          <article className="surface !p-6">
            <span className="label-eyebrow inline-flex items-center gap-2">
              <Flame className="w-3.5 h-3.5 text-marigold-500" />
              Daily Challenges
            </span>
            <div className="rule-accent my-3" />

            <ul className="space-y-3">
              {DAILY_CHALLENGES.map((c) => (
                <li key={c.id} className="flex items-center gap-3">
                  {c.done ? (
                    <CheckCircle2 className="w-4 h-4 text-moss shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-ink-300 shrink-0" />
                  )}
                  <span
                    className={`flex-1 text-sm ${
                      c.done ? "line-through text-ink-400" : "text-ink-700 dark:text-paper-100"
                    }`}
                  >
                    {c.title}
                  </span>
                  <span className="font-mono text-xs font-semibold text-marigold-500 tabular-nums">
                    +{c.reward}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 pt-4 border-t border-ink-900/10 dark:border-white/8 grid grid-cols-4 gap-2">
              {[
                { href: "/chat", label: "Чат", icon: Sparkles },
                { href: "/dictionary", label: "Словарь", icon: BookOpenCheck },
                { href: "/speaking", label: "Речь", icon: Mic },
                { href: "/lessons", label: "Урок", icon: BookOpen }
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex flex-col items-center gap-1 p-2 rounded-md border border-ink-900/10 dark:border-white/8 hover:border-marigold-500/40 hover:text-marigold-500 transition"
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] uppercase tracking-widest">{label}</span>
                </Link>
              ))}
            </div>
          </article>

          {/* Achievements */}
          <article className="surface !p-6">
            <div className="flex items-center justify-between">
              <span className="label-eyebrow inline-flex items-center gap-2">
                <Trophy className="w-3.5 h-3.5 text-marigold-500" />
                Награды
              </span>
              <Link href="/achievements" className="btn-link text-sm">
                Все
              </Link>
            </div>
            <div className="rule-accent my-3" />

            <div className="grid grid-cols-3 gap-2">
              {ACHIEVEMENTS.slice(0, 6).map((b) => (
                <div
                  key={b.id}
                  title={b.description}
                  className={`aspect-square rounded-md border border-ink-900/10 dark:border-white/8 flex flex-col items-center justify-center gap-1 text-center p-2 transition ${
                    b.earned
                      ? "bg-paper-100 dark:bg-ink-700"
                      : "opacity-40 grayscale"
                  }`}
                >
                  <span className="text-2xl">{b.emoji}</span>
                  <span className="text-[9px] font-semibold leading-tight">
                    {b.name}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </PageShell>
  );
}

/* ============================================================ */
function Stat({
  eyebrow,
  value,
  valueNode,
  unit,
  icon,
  serif,
  accent
}: {
  eyebrow: string;
  value?: string;
  valueNode?: React.ReactNode;
  unit?: string;
  icon?: React.ReactNode;
  serif?: boolean;
  accent?: boolean;
}) {
  return (
    <div className="bg-paper-50 dark:bg-ink-800 p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span className="label-eyebrow">{eyebrow}</span>
      </div>
      <div
        className={`flex items-baseline gap-2 ${
          serif ? "font-display" : "font-display"
        } font-semibold tracking-tight ${
          accent ? "text-marigold-500" : ""
        }`}
      >
        <span className="text-4xl sm:text-5xl leading-none">
          {value ?? valueNode}
        </span>
        {unit && (
          <span className="text-xs font-sans uppercase tracking-widest text-ink-400 font-semibold">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function Recommendation({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <Target className="w-4 h-4 text-marigold-500 mt-0.5 shrink-0" />
      <span className="text-ink-700 dark:text-paper-100 leading-relaxed">{children}</span>
    </li>
  );
}
