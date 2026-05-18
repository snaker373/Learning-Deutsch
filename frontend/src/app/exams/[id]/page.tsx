"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import { useToast } from "@/components/toast";
import {
  getExamForTaking,
  formatDuration,
  sectionMeta,
  STYLE_LABELS,
  STORAGE_KEY,
  type ExamForTaking
} from "@/lib/exams";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Target,
  AlertTriangle,
  ListChecks,
  ShieldAlert,
  RotateCcw,
  Sparkles
} from "lucide-react";

export default function ExamIntroPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();

  const id = params?.id as string;

  const [exam, setExam] = useState<ExamForTaking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasInProgress, setHasInProgress] = useState(false);
  const [accept, setAccept] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getExamForTaking(id)
      .then((e) => !cancelled && setExam(e))
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Detect if there's a saved attempt in progress
  useEffect(() => {
    if (!exam || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY(exam.code));
      setHasInProgress(!!raw);
    } catch {
      /* ignore */
    }
  }, [exam]);

  const startExam = () => {
    if (!accept) {
      toast.error("Подтвердите правила перед началом");
      return;
    }
    if (!exam) return;
    router.push(`/exams/${exam.code}/take`);
  };

  const resetProgress = () => {
    if (!exam || typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_KEY(exam.code));
      setHasInProgress(false);
      toast.info("Прогресс сброшен");
    } catch {
      /* ignore */
    }
  };

  if (error) {
    return (
      <PageShell>
        <Link
          href="/exams"
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-marigold-500 mb-4 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Все экзамены
        </Link>
        <div className="surface !p-10 text-center">
          <AlertTriangle className="w-8 h-8 mx-auto text-rust" />
          <h2 className="mt-3 font-display text-xl font-semibold">
            Не удалось загрузить экзамен
          </h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{error}</p>
          <Link href="/exams" className="btn-ghost mt-5 inline-flex">
            Обратно к списку
          </Link>
        </div>
      </PageShell>
    );
  }

  if (!exam) {
    return (
      <PageShell>
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-32 mb-4" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  const totalItems = exam.sections.reduce((s, sec) => s + sec.items.length, 0);
  const totalScore = exam.sections.reduce((s, sec) => s + sec.maxScore, 0);
  const styleLabel = STYLE_LABELS[exam.style] ?? exam.style;

  return (
    <PageShell>
      <Link
        href="/exams"
        className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-marigold-500 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Все экзамены
      </Link>

      {/* ============ Hero ============ */}
      <motion.header
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-10 pb-8 border-b border-ink-900/10 dark:border-white/8"
      >
        <div className="flex items-center gap-2 mb-3">
          <LevelBadge level={exam.level} solid />
          <span className="chip">{styleLabel}</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[0.95]">
          {exam.title}
        </h1>
        <p className="mt-4 max-w-3xl text-ink-600 dark:text-ink-200 text-base sm:text-lg leading-relaxed">
          {exam.description}
        </p>

        {/* Quick stats */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-px bg-ink-900/10 dark:bg-white/8 border border-ink-900/10 dark:border-white/8 rounded-lg overflow-hidden">
          <BigStat
            icon={<Clock className="w-4 h-4 text-marigold-500" />}
            eyebrow="Общее время"
            value={formatDuration(exam.durationMinutes)}
          />
          <BigStat
            icon={<Target className="w-4 h-4 text-marigold-500" />}
            eyebrow="Проходной балл"
            value={`${exam.passingPercent}%`}
          />
          <BigStat
            icon={<ListChecks className="w-4 h-4 text-marigold-500" />}
            eyebrow="Заданий"
            value={String(totalItems)}
          />
          <BigStat
            icon={<Sparkles className="w-4 h-4 text-marigold-500" />}
            eyebrow="Макс. балл"
            value={String(totalScore)}
          />
        </div>
      </motion.header>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ============ Sections breakdown ============ */}
        <div className="lg:col-span-2 space-y-6">
          <article className="surface !p-6">
            <span className="label-eyebrow">Структура экзамена</span>
            <div className="rule-accent my-3" />

            <ul className="divide-y divide-ink-900/10 dark:divide-white/8">
              {exam.sections.map((s, i) => {
                const meta = sectionMeta(s.name);
                return (
                  <li key={s.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                    {/* Number */}
                    <span className="font-display font-semibold text-2xl text-marigold-500 tabular-nums w-8 shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {/* Body */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span aria-hidden className="text-xl">{meta.emoji}</span>
                        <h3 className="font-display text-xl font-semibold leading-tight">
                          {s.name}
                          <span className="ml-2 text-ink-400 text-sm font-normal italic">
                            {meta.ru}
                          </span>
                        </h3>
                      </div>
                      <p className="mt-1 text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
                        {s.description}
                      </p>
                    </div>
                    {/* Stats */}
                    <div className="shrink-0 text-right space-y-1">
                      <div className="text-[10px] uppercase tracking-widest text-ink-400 font-semibold">
                        {s.durationMinutes} мин
                      </div>
                      <div className="font-display font-semibold tabular-nums">
                        {s.maxScore} <span className="text-ink-400 text-xs font-normal">балл.</span>
                      </div>
                      <div className="text-[11px] text-ink-500 dark:text-ink-300">
                        {s.items.length} заданий
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>

          {/* What we DO NOT show */}
          <article className="surface !p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-rust" aria-hidden />
            <span className="label-eyebrow inline-flex items-center gap-2">
              <ShieldAlert className="w-3.5 h-3.5 text-rust" />
              Условия как на настоящем экзамене
            </span>
            <div className="rule-accent my-3" />
            <ul className="space-y-2 text-sm text-ink-700 dark:text-paper-100">
              {(exam.rules.length > 0
                ? exam.rules
                : [
                    "Подсказки во время экзамена не показываются.",
                    "Каждая часть имеет свой таймер — он не останавливается.",
                    "Вернуться к предыдущей части нельзя.",
                    "AI оценит письмо и устную речь по рубрикам уровня."
                  ]
              ).map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-rust mt-1.5 shrink-0">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* ============ Right rail: start CTA ============ */}
        <aside className="space-y-6">
          <article className="surface !p-6">
            <span className="label-eyebrow">Начать экзамен</span>
            <div className="rule-accent my-3" />

            {hasInProgress && (
              <div className="mb-4 p-3 rounded-md bg-marigold-100 dark:bg-marigold-500/10 border-l-2 border-marigold-500 text-sm">
                <div className="font-semibold mb-0.5">У вас есть незавершённая попытка</div>
                <div className="text-ink-600 dark:text-ink-200 text-[12px]">
                  Прогресс будет восстановлен при следующем входе в экзамен.
                </div>
                <button
                  onClick={resetProgress}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rust hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Сбросить и начать заново
                </button>
              </div>
            )}

            {/* Acceptance checkbox */}
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={accept}
                onChange={(e) => setAccept(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-marigold-500 cursor-pointer"
              />
              <span className="text-[13px] text-ink-700 dark:text-paper-100 leading-relaxed">
                Я понимаю условия — таймер не остановить, подсказок нет,
                назад вернуться нельзя.
              </span>
            </label>

            <button
              onClick={startExam}
              disabled={!accept}
              className="btn-primary w-full mt-5 !py-3 text-base"
            >
              {hasInProgress ? "Продолжить" : "Начать"} <ArrowRight className="w-4 h-4" />
            </button>

            <p className="mt-3 text-[11px] text-ink-500 dark:text-ink-300 text-center">
              Не закрывайте вкладку во время экзамена — иначе пропадёт время.
            </p>
          </article>

          <article className="surface !p-6">
            <span className="label-eyebrow">Как оценивается</span>
            <div className="rule-accent my-3" />
            <ul className="space-y-2 text-sm text-ink-600 dark:text-ink-200">
              <li>
                <b>Lesen / Hören</b> — автоматическая проверка по эталону.
              </li>
              <li>
                <b>Schreiben / Sprechen</b> — AI оценивает по рубрикам уровня
                (грамматика, лексика, связность, соответствие заданию).
              </li>
              <li>
                Финальная оценка =&nbsp;сумма баллов всех частей.
                Сдано, если ≥ <b>{exam.passingPercent}%</b>.
              </li>
            </ul>
          </article>
        </aside>
      </div>
    </PageShell>
  );
}

/* ------------------------------------------------------------ */
function BigStat({
  eyebrow,
  value,
  icon
}: {
  eyebrow: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-paper-50 dark:bg-ink-800 p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="label-eyebrow">{eyebrow}</span>
      </div>
      <div className="font-display text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>
    </div>
  );
}
