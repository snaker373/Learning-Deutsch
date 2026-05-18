"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import {
  listExams,
  formatDuration,
  sectionMeta,
  STYLE_LABELS,
  type ExamSummary,
  type Level
} from "@/lib/exams";
import {
  ArrowRight,
  Clock,
  Target,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

const LEVEL_FILTERS: (Level | "ALL")[] = ["ALL", "A2", "B1", "B2", "C1"];

export default function ExamsListPage() {
  const [exams, setExams] = useState<ExamSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Level | "ALL">("ALL");

  useEffect(() => {
    let cancelled = false;
    listExams()
      .then((list) => !cancelled && setExams(list))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!exams) return null;
    if (filter === "ALL") return exams;
    return exams.filter((e) => e.level === filter);
  }, [exams, filter]);

  return (
    <PageShell>
      {/* ====== Header ====== */}
      <header className="mb-10 pb-8 border-b border-ink-900/10 dark:border-white/8 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <span className="label-eyebrow">Modellprüfungen</span>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-[0.95]">
            Экзамены
          </h1>
          <p className="mt-3 max-w-2xl text-ink-600 dark:text-ink-200">
            Имитационные тесты в формате <b>telc</b> и <b>DTZ</b>: четыре части
            (Lesen / Hören / Schreiben / Sprechen), таймер, проходной балл и
            оценка AI по рубрикам. Подсказок во время экзамена нет.
          </p>
        </div>
      </header>

      {/* ====== Disclaimer ====== */}
      <div className="surface !p-4 mb-6 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-marigold-500 shrink-0 mt-0.5" />
        <p className="text-sm text-ink-600 dark:text-ink-200 leading-relaxed">
          Это <b>учебные тесты</b>, написанные специально для платформы по
          структуре официальных экзаменов. Они <b>не заменяют</b> реальную
          сдачу telc / DTZ и не используют их защищённые материалы. Сертификат
          выдают только аккредитованные центры.
        </p>
      </div>

      {/* ====== Filter ====== */}
      <div className="flex flex-wrap gap-2 mb-6">
        {LEVEL_FILTERS.map((l) => (
          <button
            key={l}
            onClick={() => setFilter(l)}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-bold tracking-wider transition border",
              filter === l
                ? "border-marigold-500 bg-marigold-500 text-white"
                : "border-ink-900/10 dark:border-white/10 text-ink-600 dark:text-ink-200 hover:border-marigold-500/40"
            )}
          >
            {l === "ALL" ? "ВСЕ" : l}
          </button>
        ))}
      </div>

      {/* ====== Body ====== */}
      {error ? (
        <div className="surface !p-10 text-center">
          <AlertTriangle className="w-8 h-8 mx-auto text-rust" />
          <h2 className="mt-3 font-display text-xl font-semibold">
            Не удалось загрузить экзамены
          </h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{error}</p>
        </div>
      ) : !filtered ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface !p-10 text-center">
          <p className="text-ink-500">Нет экзаменов для выбранного уровня.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((exam, i) => (
            <ExamCard key={exam.id} exam={exam} index={i} />
          ))}
        </div>
      )}
    </PageShell>
  );
}

/* ============================================================ */

function ExamCard({ exam, index }: { exam: ExamSummary; index: number }) {
  const styleLabel = STYLE_LABELS[exam.style] ?? exam.style;
  const totalItems = exam.sections.reduce((s, x) => s + x.itemCount, 0);

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
      className="surface !p-0 overflow-hidden hover:-translate-y-0.5 hover:shadow-lift transition group"
    >
      <div className="p-6 pb-5">
        <div className="flex items-center gap-2 mb-3">
          <LevelBadge level={exam.level} solid />
          <span className="chip">{styleLabel}</span>
        </div>
        <h2 className="font-display text-2xl font-semibold tracking-tight leading-tight">
          {exam.title}
        </h2>
        <p className="mt-2 text-sm text-ink-600 dark:text-ink-300 leading-relaxed line-clamp-3">
          {exam.description}
        </p>

        {/* Stats row */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat
            icon={<Clock className="w-3.5 h-3.5" />}
            eyebrow="Время"
            value={formatDuration(exam.durationMinutes)}
          />
          <Stat
            icon={<Target className="w-3.5 h-3.5" />}
            eyebrow="Проход"
            value={`${exam.passingPercent}%`}
          />
          <Stat
            icon={<Sparkles className="w-3.5 h-3.5" />}
            eyebrow="Заданий"
            value={String(totalItems)}
          />
        </div>
      </div>

      {/* Sections strip */}
      <div className="border-t border-ink-900/10 dark:border-white/8 px-6 py-4 grid grid-cols-2 gap-x-4 gap-y-2">
        {exam.sections.map((s) => {
          const meta = sectionMeta(s.name);
          return (
            <div
              key={s.id}
              className="flex items-center gap-2 text-[12px] text-ink-600 dark:text-ink-200"
            >
              <span aria-hidden className="text-base">
                {meta.emoji}
              </span>
              <span className="font-display font-semibold">{s.name}</span>
              <span className="ml-auto font-mono text-ink-400 tabular-nums">
                {s.durationMinutes}м · {s.maxScore}б
              </span>
            </div>
          );
        })}
      </div>

      {/* CTA */}
      <div className="border-t border-ink-900/10 dark:border-white/8 px-6 py-4 flex items-center justify-between">
        <div className="text-[12px] text-ink-500 dark:text-ink-300">
          Lesen · Hören · Schreiben · Sprechen
        </div>
        <Link
          href={`/exams/${exam.code}`}
          className="btn-primary !px-4 !py-2 text-sm"
          aria-label={`Подробнее о ${exam.title}`}
        >
          Открыть <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.article>
  );
}

function Stat({
  eyebrow,
  value,
  icon
}: {
  eyebrow: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <span className="label-eyebrow inline-flex items-center gap-1">
        {icon}
        {eyebrow}
      </span>
      <span className="font-display text-lg font-semibold tabular-nums mt-0.5">
        {value}
      </span>
    </div>
  );
}
