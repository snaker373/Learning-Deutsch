"use client";

import { useState } from "react";
import Link from "next/link";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { LESSONS, LEVELS } from "@/lib/mock-data";
import type { Level } from "@/lib/store";
import { BookOpen, Mic, Headphones, Sparkles, Clock, ArrowRight } from "lucide-react";

const CAT_ICON = {
  grammar: Sparkles,
  vocabulary: BookOpen,
  speaking: Mic,
  listening: Headphones
};

export default function LessonsPage() {
  const [filter, setFilter] = useState<Level | "ALL">("ALL");

  const lessons = filter === "ALL" ? LESSONS : LESSONS.filter((l) => l.level === filter);

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Уроки</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Структурированный курс A1–C1 с AI-проверкой ответов.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setFilter("ALL")}
          className={`px-4 py-1.5 rounded-xl text-sm font-medium transition ${
            filter === "ALL" ? "bg-neon-gradient text-white shadow-glow" : "btn-ghost"
          }`}
        >
          Все
        </button>
        {LEVELS.map((l) => (
          <button
            key={l.code}
            onClick={() => setFilter(l.code)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition ${
              filter === l.code ? "bg-neon-gradient text-white shadow-glow" : "btn-ghost"
            }`}
          >
            {l.code}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {lessons.map((lesson) => {
          const Icon = CAT_ICON[lesson.category];
          return (
            <Link key={lesson.id} href={`/lessons/${lesson.id}`}>
              <GlassCard className="hover:-translate-y-1 transition cursor-pointer h-full">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-neon-gradient flex items-center justify-center text-white shadow-glow">
                    <Icon className="w-5 h-5" />
                  </div>
                  <LevelBadge level={lesson.level} />
                </div>
                <h3 className="font-semibold text-lg mt-4">{lesson.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {lesson.description}
                </p>
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-200/50 dark:border-white/5">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {lesson.duration} мин
                    </span>
                    <span className="font-semibold neon-text">+{lesson.xp} XP</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </PageShell>
  );
}
