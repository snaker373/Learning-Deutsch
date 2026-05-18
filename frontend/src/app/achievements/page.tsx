"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { ACHIEVEMENTS, RARITY_STYLES, type Achievement } from "@/lib/mock-data";
import { Trophy, Filter, Lock, Sparkles, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | Achievement["category"];

const CATEGORIES: { id: CategoryFilter; label: string; emoji: string }[] = [
  { id: "all", label: "Все", emoji: "✨" },
  { id: "streak", label: "Streaks", emoji: "🔥" },
  { id: "lessons", label: "Уроки", emoji: "📖" },
  { id: "vocabulary", label: "Словарь", emoji: "📚" },
  { id: "speaking", label: "Speaking", emoji: "🎤" },
  { id: "social", label: "Social", emoji: "👥" },
  { id: "secret", label: "Секретные", emoji: "🔮" }
];

export default function AchievementsPage() {
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [search, setSearch] = useState("");
  const [showLocked, setShowLocked] = useState(true);

  const filtered = useMemo(() => {
    return ACHIEVEMENTS.filter((a) => {
      if (filter !== "all" && a.category !== filter) return false;
      if (!showLocked && !a.earned) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filter, search, showLocked]);

  const earnedCount = ACHIEVEMENTS.filter((a) => a.earned).length;
  const totalXp = ACHIEVEMENTS.filter((a) => a.earned).reduce((s, a) => s + a.xp, 0);

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Награды</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Открывай достижения за свой прогресс — каждое даёт XP.
        </p>
      </div>

      {/* Stats overview */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <GlassCard className="text-center">
          <Trophy className="w-6 h-6 mx-auto text-yellow-500" />
          <div className="text-3xl font-bold mt-2">
            <span className="neon-text">{earnedCount}</span>
            <span className="text-slate-400 text-lg"> / {ACHIEVEMENTS.length}</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Получено</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Sparkles className="w-6 h-6 mx-auto text-brand-500" />
          <div className="text-3xl font-bold mt-2">
            <span className="neon-text">{totalXp}</span>
            <span className="text-slate-400 text-sm"> XP</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Награды дали</div>
        </GlassCard>
        <GlassCard className="text-center">
          <Lock className="w-6 h-6 mx-auto text-violet-500" />
          <div className="text-3xl font-bold mt-2">
            <span className="neon-text-pink">{ACHIEVEMENTS.length - earnedCount}</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Осталось открыть</div>
        </GlassCard>
      </div>

      {/* Controls */}
      <GlassCard className="mb-5 !p-3 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Найти награду…"
            className="input pl-10 !py-2"
          />
        </div>
        <button
          onClick={() => setShowLocked((v) => !v)}
          className={`btn-ghost text-sm ${
            !showLocked ? "ring-2 ring-brand-500/40" : ""
          }`}
        >
          <Filter className="w-4 h-4" />
          {showLocked ? "Все" : "Только полученные"}
        </button>
      </GlassCard>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition flex items-center gap-1.5 ${
              filter === c.id
                ? "bg-neon-gradient text-white shadow-glow"
                : "btn-ghost"
            }`}
          >
            <span>{c.emoji}</span>
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-slate-500">Ничего не найдено</p>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((a, i) => (
            <AchievementCard key={a.id} achievement={a} index={i} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

function AchievementCard({
  achievement: a,
  index
}: {
  achievement: Achievement;
  index: number;
}) {
  const r = RARITY_STYLES[a.rarity];
  const progress = Math.round((a.progress ?? 0) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
    >
      <GlassCard
        className={cn(
          "relative overflow-hidden transition hover:-translate-y-1 ring-1 h-full",
          r.ring,
          a.earned && a.rarity === "legendary" && "shadow-glow",
          !a.earned && "opacity-90"
        )}
      >
        {/* Rarity ribbon */}
        <span
          className={cn(
            "absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full",
            r.bg,
            r.text
          )}
        >
          {r.label}
        </span>

        {/* Locked overlay icon */}
        {!a.earned && (
          <div className="absolute top-3 left-3 w-7 h-7 rounded-lg bg-slate-900/70 dark:bg-white/10 flex items-center justify-center text-white">
            <Lock className="w-3.5 h-3.5" />
          </div>
        )}

        <div className="flex flex-col items-center text-center pt-6">
          <div
            className={cn(
              "w-20 h-20 rounded-2xl flex items-center justify-center text-5xl shadow-glow transition",
              a.earned
                ? "bg-neon-gradient animate-float"
                : "bg-slate-200/50 dark:bg-white/5 grayscale"
            )}
          >
            {a.earned ? a.emoji : "🔒"}
          </div>
          <h3 className="font-bold text-lg mt-4">{a.name}</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 min-h-[2.5em]">
            {a.description}
          </p>

          {a.earned ? (
            <div className="mt-4 chip">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold">+{a.xp} XP</span>
            </div>
          ) : (
            <div className="w-full mt-4">
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>{a.progressLabel ?? "Не начато"}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-200/60 dark:bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-neon-gradient"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, delay: index * 0.04 }}
                />
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </motion.div>
  );
}
