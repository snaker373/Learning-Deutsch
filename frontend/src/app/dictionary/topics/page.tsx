"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { Skeleton } from "@/components/skeleton";
import {
  searchWords,
  TOPIC_GROUPS,
  TOPIC_LABELS,
  type Word
} from "@/lib/dictionary";
import { ArrowLeft, ArrowRight, Library, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopicCount {
  topic: string;
  count: number;
}

export default function TopicsBrowsePage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Fetch a big page once to derive topic counts
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    searchWords({ size: 100, page: 0 })
      .then(async (first) => {
        const all: Word[] = [...first.content];
        for (let p = 1; p < first.totalPages; p++) {
          if (cancelled) return;
          const next = await searchWords({ size: 100, page: p });
          all.push(...next.content);
        }
        if (cancelled) return;
        const map: Record<string, number> = {};
        all.forEach((w) => {
          if (!w.topic) return;
          map[w.topic] = (map[w.topic] ?? 0) + 1;
        });
        setCounts(map);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const groupTotals = useMemo(() => {
    const out: Record<string, number> = {};
    TOPIC_GROUPS.forEach((g) => {
      out[g.id] = g.topics.reduce((s, t) => s + (counts[t] ?? 0), 0);
    });
    return out;
  }, [counts]);

  return (
    <PageShell>
      <Link
        href="/dictionary"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-500 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" /> К словарю
      </Link>

      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Library className="w-8 h-8 text-brand-500" />
            Темы
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Изучай слова по категориям. {TOPIC_GROUPS.length} групп ·{" "}
            <b>{Object.keys(counts).length}</b> подтем
          </p>
        </div>
      </div>

      {/* Group cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TOPIC_GROUPS.map((group, gi) => {
          const total = groupTotals[group.id] ?? 0;
          return (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(gi * 0.04, 0.4) }}
            >
              <GlassCard className="h-full !p-5 hover:-translate-y-1 transition relative overflow-hidden">
                {/* Gradient blob */}
                <div
                  className={cn(
                    "absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-30 blur-3xl pointer-events-none bg-gradient-to-br",
                    group.gradient
                  )}
                />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center text-2xl shadow-glow shrink-0",
                        group.gradient
                      )}
                    >
                      {group.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-lg leading-tight">
                        {group.title}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  {/* Sub-topic chips */}
                  <div className="flex flex-wrap gap-1.5 mb-3 min-h-[3.5rem]">
                    {loading ? (
                      <>
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-24" />
                        <Skeleton className="h-6 w-16" />
                      </>
                    ) : (
                      group.topics.map((t) => {
                        const info = TOPIC_LABELS[t];
                        const count = counts[t] ?? 0;
                        if (!info || count === 0) return null;
                        return (
                          <Link
                            key={t}
                            href={`/dictionary?topic=${encodeURIComponent(t)}`}
                            className="chip hover:bg-white/90 dark:hover:bg-white/10 transition cursor-pointer"
                          >
                            <span>{info.emoji}</span>
                            <span>{info.label}</span>
                            <span className="text-slate-400 ml-0.5">{count}</span>
                          </Link>
                        );
                      })
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200/50 dark:border-white/5">
                    <span className="text-sm text-slate-500">
                      <b className="text-slate-700 dark:text-slate-200">
                        {loading ? "—" : total}
                      </b>{" "}
                      слов
                    </span>
                    <Link
                      href={`/dictionary?group=${encodeURIComponent(group.id)}`}
                      className="text-sm font-semibold neon-text inline-flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Учить <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {/* All topics flat list */}
      <div className="mt-10">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-brand-500" />
          <h2 className="text-xl font-bold">Все темы</h2>
        </div>
        <GlassCard>
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {Array.from({ length: 16 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {Object.entries(counts)
                .sort(([, a], [, b]) => b - a)
                .map(([t, count]) => {
                  const info = TOPIC_LABELS[t];
                  if (!info) return null;
                  return (
                    <Link
                      key={t}
                      href={`/dictionary?topic=${encodeURIComponent(t)}`}
                      className="glass !p-3 flex items-center gap-2 hover:scale-[1.02] transition"
                    >
                      <span className="text-xl shrink-0">{info.emoji}</span>
                      <span className="flex-1 text-sm font-medium truncate">
                        {info.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {count}
                      </span>
                    </Link>
                  );
                })}
            </div>
          )}
        </GlassCard>
      </div>
    </PageShell>
  );
}
