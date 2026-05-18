"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import {
  getAttemptResult,
  formatTimer,
  sectionMeta,
  type AttemptResult,
  type SectionResult,
  type ItemResult
} from "@/lib/exams";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Trophy,
  Share2,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ExamResultPage() {
  const params = useParams();
  const attemptId = params?.attemptId as string;
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    let cancelled = false;
    getAttemptResult(attemptId)
      .then((r) => !cancelled && setResult(r))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  if (error) {
    return (
      <PageShell>
        <div className="surface !p-10 text-center">
          <AlertTriangle className="w-8 h-8 mx-auto text-rust" />
          <h2 className="mt-3 font-display text-xl font-semibold">
            Не удалось загрузить результат
          </h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{error}</p>
          <Link href="/exams" className="btn-ghost mt-5 inline-flex">
            К списку экзаменов
          </Link>
        </div>
      </PageShell>
    );
  }

  if (!result) {
    return (
      <PageShell>
        <Skeleton className="h-12 w-64 mb-6" />
        <Skeleton className="h-48 mb-4" />
        <Skeleton className="h-96" />
      </PageShell>
    );
  }

  return <ResultUI result={result} attemptId={attemptId} />;
}

/* ============================================================ */

function ResultUI({
  result,
  attemptId
}: {
  result: AttemptResult;
  attemptId: string;
}) {
  const { passed, percent, passingPercent, score, maxScore, sections } = result;

  // Identify strongest / weakest section by percent
  const ranked = useMemo(
    () =>
      [...sections]
        .filter((s) => s.maxScore > 0)
        .sort((a, b) => b.percent - a.percent),
    [sections]
  );
  const strongest = ranked[0];
  const weakest = ranked[ranked.length - 1];

  return (
    <PageShell>
      <Link
        href="/exams"
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-marigold-500 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Все экзамены
      </Link>

      {/* ============ Verdict hero ============ */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={cn(
          "relative overflow-hidden rounded-xl p-8 sm:p-10 mb-8 border",
          passed
            ? "bg-paper-100 dark:bg-ink-800 border-moss/40"
            : "bg-paper-100 dark:bg-ink-800 border-rust/40"
        )}
      >
        <div
          aria-hidden
          className={cn(
            "absolute top-0 left-0 w-1.5 h-full",
            passed ? "bg-moss" : "bg-rust"
          )}
        />
        <div className="grid sm:grid-cols-[auto_1fr_auto] items-center gap-6">
          <div
            className={cn(
              "w-20 h-20 rounded-full flex items-center justify-center text-white shrink-0",
              passed ? "bg-moss" : "bg-rust"
            )}
          >
            {passed ? (
              <Trophy className="w-10 h-10" />
            ) : (
              <RotateCcw className="w-10 h-10" />
            )}
          </div>
          <div className="min-w-0">
            <span className="label-eyebrow">
              {passed ? "Сдано" : "Не сдано"} · {result.examLevel}
            </span>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              {result.examTitle}
            </h1>
            <p className="mt-2 text-ink-600 dark:text-ink-200 text-sm">
              Время: {formatTimer(result.durationSec)} · Проходной балл:{" "}
              {passingPercent}%
            </p>
          </div>
          <div className="text-right">
            <div className="font-display text-6xl sm:text-7xl font-semibold tracking-tight tabular-nums leading-none">
              {percent}
              <span className="text-ink-400 text-3xl">%</span>
            </div>
            <div className="font-mono text-xs text-ink-500 dark:text-ink-300 mt-1">
              {score} / {maxScore} баллов
            </div>
          </div>
        </div>

        {/* Threshold strip */}
        <div className="mt-7">
          <div className="relative h-2 bg-ink-900/8 dark:bg-white/8 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 1.0, ease: [0.2, 0.8, 0.2, 1] }}
              className={cn("h-full", passed ? "bg-moss" : "bg-rust")}
            />
            <span
              aria-hidden
              className="absolute top-0 bottom-0 w-px bg-ink-900 dark:bg-paper-100"
              style={{ left: `${passingPercent}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-ink-500 dark:text-ink-300 font-mono tabular-nums">
            <span>0%</span>
            <span style={{ marginLeft: `calc(${passingPercent}% - 30px)` }}>
              ↑ {passingPercent}% порог
            </span>
            <span>100%</span>
          </div>
        </div>

        {/* Overall AI feedback */}
        {result.overallFeedback && (
          <div className="mt-7 pt-6 border-t border-ink-900/10 dark:border-white/8">
            <span className="label-eyebrow inline-flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-marigold-500" />
              Комментарий
            </span>
            <p className="mt-2 font-serif text-base text-ink-800 dark:text-paper-100 leading-relaxed">
              {result.overallFeedback}
            </p>
          </div>
        )}
      </motion.section>

      {/* ============ Section summary table ============ */}
      <article className="surface !p-0 mb-8 overflow-hidden">
        <div className="px-6 py-4 border-b border-ink-900/10 dark:border-white/8 flex items-center justify-between flex-wrap gap-3">
          <div>
            <span className="label-eyebrow">Результаты по частям</span>
          </div>
          {strongest && weakest && strongest !== weakest && (
            <div className="text-xs text-ink-500 dark:text-ink-300">
              Сильнее всего:{" "}
              <b className="text-moss">{strongest.name}</b> · слабее всего:{" "}
              <b className="text-rust">{weakest.name}</b>
            </div>
          )}
        </div>

        <ul className="divide-y divide-ink-900/10 dark:divide-white/8">
          {sections.map((s) => (
            <SectionRow key={s.id} section={s} />
          ))}
        </ul>
      </article>

      {/* ============ Per-section drill-down ============ */}
      <div className="space-y-5">
        {sections.map((s) => (
          <SectionDetail key={s.id} section={s} />
        ))}
      </div>

      {/* ============ Footer actions ============ */}
      <div className="mt-10 flex flex-wrap gap-3 justify-end">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                window.location.origin + `/exams/result/${attemptId}`
              );
            } catch {}
          }}
          className="btn-ghost"
        >
          <Share2 className="w-4 h-4" /> Скопировать ссылку
        </button>
        <Link href={`/exams/${result.examId}`} className="btn-ghost">
          <RotateCcw className="w-4 h-4" /> Пройти ещё раз
        </Link>
        <Link href="/exams" className="btn-primary">
          К списку экзаменов <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </PageShell>
  );
}

/* ============================================================ */
function SectionRow({ section }: { section: SectionResult }) {
  const meta = sectionMeta(section.name);
  return (
    <li className="px-6 py-4 grid grid-cols-[auto_1fr_auto_auto] gap-4 items-center">
      <span className="text-2xl shrink-0" aria-hidden>
        {meta.emoji}
      </span>
      <div className="min-w-0">
        <div className="font-display font-semibold text-lg leading-tight">
          {section.name}{" "}
          <span className="text-ink-400 text-sm font-normal italic">
            {meta.ru}
          </span>
        </div>
        {/* Mini progress bar */}
        <div className="mt-1.5 h-1 bg-ink-900/8 dark:bg-white/8 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${section.percent}%` }}
            transition={{ duration: 0.7 }}
            className={cn(
              "h-full",
              section.percent >= 75
                ? "bg-moss"
                : section.percent >= 50
                ? "bg-marigold-500"
                : "bg-rust"
            )}
          />
        </div>
      </div>
      <div className="text-right shrink-0">
        <div className="font-display font-semibold text-2xl tabular-nums leading-none">
          {section.percent}
          <span className="text-ink-400 text-base">%</span>
        </div>
        <div className="font-mono text-[11px] text-ink-500 dark:text-ink-300 tabular-nums mt-0.5">
          {section.score} / {section.maxScore}
        </div>
      </div>
      <div className="text-right shrink-0 hidden sm:block">
        {section.passed ? (
          <span className="text-[11px] uppercase tracking-widest font-bold text-moss">
            ✓ Сдано
          </span>
        ) : (
          <span className="text-[11px] uppercase tracking-widest font-bold text-rust">
            ✗ Не сдано
          </span>
        )}
      </div>
    </li>
  );
}

/* ============================================================ */
function SectionDetail({ section }: { section: SectionResult }) {
  const meta = sectionMeta(section.name);
  const [open, setOpen] = useState(false);

  // Default-open the section if it's weak — user wants to see what went wrong.
  useEffect(() => {
    if (section.percent < 60) setOpen(true);
  }, [section.percent]);

  return (
    <article className="surface !p-0 overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-6 py-4 flex items-center gap-3 text-left"
      >
        <span aria-hidden className="text-xl">
          {meta.emoji}
        </span>
        <span className="font-display text-lg font-semibold flex-1">
          {section.name}{" "}
          <span className="text-ink-400 text-sm font-normal italic">
            {meta.ru}
          </span>
        </span>
        <span className="font-mono tabular-nums text-sm text-ink-500 dark:text-ink-300">
          {section.score}/{section.maxScore} ({section.percent}%)
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-ink-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-ink-400" />
        )}
      </button>
      {open && (
        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="border-t border-ink-900/10 dark:border-white/8 divide-y divide-ink-900/10 dark:divide-white/8"
        >
          {section.items.map((it, i) => (
            <ItemRow key={it.id} item={it} index={i} />
          ))}
        </motion.ul>
      )}
    </article>
  );
}

/* ============================================================ */
function ItemRow({ item, index }: { item: ItemResult; index: number }) {
  // Long open-ended answers are collapsed by default.
  const isOpenEnded =
    item.kind === "WRITING" || item.kind === "SPEAKING" || item.kind === "SHORT_ANSWER";
  const longAnswer =
    typeof item.userAnswer === "string" && item.userAnswer.length > 220;
  const [showFull, setShowFull] = useState(!longAnswer);

  // For partially-correct MATCH (e.g. 4 of 6) we render warning, not error.
  const partial = !item.correct && item.points > 0;

  const verdict = item.correct
    ? { icon: <CheckCircle2 className="w-4 h-4" />, tone: "text-moss bg-moss/10 border-moss/30" }
    : partial
    ? {
        icon: <AlertTriangle className="w-4 h-4" />,
        tone: "text-marigold-700 dark:text-marigold-300 bg-marigold-100 dark:bg-marigold-500/10 border-marigold-500/30"
      }
    : { icon: <XCircle className="w-4 h-4" />, tone: "text-rust bg-rust/10 border-rust/30" };

  const userAnswer =
    item.userAnswer && item.userAnswer.length > 0 ? item.userAnswer : "—";

  return (
    <li className="px-6 py-4">
      <div className="flex items-start gap-3">
        <span className="font-mono text-[11px] tracking-widest text-ink-400 font-semibold shrink-0 mt-1 w-6">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] uppercase tracking-widest font-bold border",
                verdict.tone
              )}
            >
              {verdict.icon}
              {item.correct
                ? "Верно"
                : partial
                ? "Частично"
                : "Неверно"}
            </span>
            <span className="chip">{item.kind}</span>
            <span className="font-mono text-[11px] text-ink-500 dark:text-ink-300 tabular-nums">
              {item.points} / {item.maxPoints}
            </span>
          </div>

          {/* User answer */}
          <div>
            <span className="label-eyebrow">Ваш ответ</span>
            <div
              className={cn(
                "mt-1 p-2.5 rounded-md text-sm border",
                isOpenEnded
                  ? "font-serif bg-paper-100 dark:bg-ink-700 border-ink-900/10 dark:border-white/8"
                  : "bg-paper-100 dark:bg-ink-700 border-ink-900/10 dark:border-white/8"
              )}
            >
              {showFull || !longAnswer ? (
                <p className="whitespace-pre-wrap leading-relaxed">{userAnswer}</p>
              ) : (
                <>
                  <p className="whitespace-pre-wrap leading-relaxed line-clamp-4">
                    {userAnswer}
                  </p>
                  <button
                    onClick={() => setShowFull(true)}
                    className="mt-2 text-xs btn-link"
                  >
                    Показать целиком
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Correct answer (only for closed-ended) */}
          {item.correctAnswer && !item.correct && (
            <div>
              <span className="label-eyebrow text-moss">Правильно</span>
              <div className="mt-1 p-2.5 rounded-md text-sm bg-moss/8 border-l-2 border-moss font-serif">
                {item.correctAnswer}
              </div>
            </div>
          )}

          {/* AI feedback */}
          {item.feedback && (
            <div className="flex gap-2 p-3 rounded-md bg-marigold-100 dark:bg-marigold-500/10 border-l-2 border-marigold-500">
              <Sparkles className="w-4 h-4 text-marigold-500 shrink-0 mt-0.5" />
              <p className="text-sm text-ink-800 dark:text-paper-100 leading-relaxed">
                {item.feedback}
              </p>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
