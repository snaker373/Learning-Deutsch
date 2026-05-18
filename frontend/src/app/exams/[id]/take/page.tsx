"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import { ExamItem } from "@/components/exam-item";
import { useToast } from "@/components/toast";
import {
  getExamForTaking,
  gradeExam,
  formatTimer,
  sectionMeta,
  STORAGE_KEY,
  countAnswered,
  type ExamForTaking,
  type AnswerValue,
  type SafeItem
} from "@/lib/exams";
import {
  ArrowRight,
  AlertTriangle,
  Loader2,
  Clock,
  X,
  Send
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Persisted attempt state (localStorage). Restored on mount so the user
 * can resume after a refresh — but the timer continues from where it
 * was, NOT from where the user left off (you can't pause an exam).
 */
interface SavedState {
  examCode: string;
  /** Wall-clock start time of the *current section*, ms-since-epoch. */
  sectionStartedAt: number;
  /** Index of the section the user is in. */
  sectionIdx: number;
  /** Answers, keyed by item.id, accumulated across all sections so far. */
  answers: Record<string, AnswerValue>;
  /** Wall-clock start of the whole exam, for total-duration reporting. */
  examStartedAt: number;
}

export default function ExamTakePage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();

  const id = params?.id as string;

  const [exam, setExam] = useState<ExamForTaking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sectionIdx, setSectionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const sectionStartedAtRef = useRef<number>(0);
  const examStartedAtRef = useRef<number>(0);
  const tickRef = useRef<number | null>(null);
  // We keep the latest answers in a ref to avoid stale-closure issues in
  // the auto-advance handler & the unload listener.
  const answersRef = useRef(answers);
  answersRef.current = answers;

  /* -------------------------------------------------------- */
  /*  Load exam + restore saved state                         */
  /* -------------------------------------------------------- */
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getExamForTaking(id)
      .then((e) => {
        if (cancelled) return;
        setExam(e);
        // Try restore.
        try {
          const raw = localStorage.getItem(STORAGE_KEY(e.code));
          if (raw) {
            const saved = JSON.parse(raw) as SavedState;
            if (saved.examCode === e.code) {
              setSectionIdx(saved.sectionIdx);
              setAnswers(saved.answers ?? {});
              sectionStartedAtRef.current = saved.sectionStartedAt;
              examStartedAtRef.current = saved.examStartedAt;
              return;
            }
          }
        } catch {
          /* ignore */
        }
        // Fresh start.
        const now = Date.now();
        sectionStartedAtRef.current = now;
        examStartedAtRef.current = now;
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id]);

  /* -------------------------------------------------------- */
  /*  Persist on every change                                 */
  /* -------------------------------------------------------- */
  const persist = useCallback(
    (override?: Partial<SavedState>) => {
      if (!exam) return;
      try {
        const state: SavedState = {
          examCode: exam.code,
          sectionStartedAt: sectionStartedAtRef.current,
          examStartedAt: examStartedAtRef.current,
          sectionIdx,
          answers: answersRef.current,
          ...override
        };
        localStorage.setItem(STORAGE_KEY(exam.code), JSON.stringify(state));
      } catch {
        /* quota / private mode */
      }
    },
    [exam, sectionIdx]
  );

  // Save when section changes or answers change
  useEffect(() => {
    if (exam) persist();
  }, [exam, sectionIdx, answers, persist]);

  // Save once more when the user closes / refreshes the tab
  useEffect(() => {
    const handler = () => persist();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [persist]);

  /* -------------------------------------------------------- */
  /*  Timer                                                   */
  /* -------------------------------------------------------- */
  const section = exam?.sections[sectionIdx];

  // Reset elapsed when the section changes (after submission of prev section)
  const tick = useCallback(() => {
    if (!section) return;
    const elapsedSec = Math.floor(
      (Date.now() - sectionStartedAtRef.current) / 1000
    );
    const left = section.durationMinutes * 60 - elapsedSec;
    setSecondsLeft(Math.max(0, left));
  }, [section]);

  useEffect(() => {
    if (!section) return;
    tick();
    tickRef.current = window.setInterval(tick, 1000);
    return () => {
      if (tickRef.current !== null) clearInterval(tickRef.current);
    };
  }, [section, tick]);

  const advance = useCallback(() => {
    if (!exam) return;
    if (sectionIdx + 1 < exam.sections.length) {
      setSectionIdx((i) => i + 1);
      sectionStartedAtRef.current = Date.now();
    } else {
      void submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, sectionIdx]);

  // Auto-advance / auto-submit when time runs out for the section
  useEffect(() => {
    if (!exam || !section) return;
    if (secondsLeft <= 0 && tickRef.current !== null) {
      // Block re-entry: kill the interval, schedule advance.
      clearInterval(tickRef.current);
      tickRef.current = null;
      const isLast = sectionIdx + 1 >= exam.sections.length;
      toast.info(
        isLast ? "Время вышло — отправляем экзамен" : "Время части закончилось"
      );
      // small delay so the toast is visible before re-render
      window.setTimeout(() => advance(), 600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  /* -------------------------------------------------------- */
  /*  Submit                                                  */
  /* -------------------------------------------------------- */
  const submit = useCallback(async () => {
    if (!exam || submitting) return;
    setSubmitting(true);
    if (tickRef.current !== null) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    const durationSec = Math.floor(
      (Date.now() - examStartedAtRef.current) / 1000
    );
    try {
      const res = await gradeExam(exam.code, {
        examId: exam.id,
        answers: answersRef.current,
        durationSec
      });
      // Clear saved progress on successful submission.
      try {
        localStorage.removeItem(STORAGE_KEY(exam.code));
      } catch {
        /* ignore */
      }
      router.push(`/exams/result/${res.id ?? ""}`);
    } catch (e) {
      toast.error("Не удалось отправить экзамен", (e as Error).message);
      setSubmitting(false);
    }
  }, [exam, router, submitting, toast]);

  /* -------------------------------------------------------- */
  /*  Render guards                                           */
  /* -------------------------------------------------------- */
  if (error) {
    return (
      <PageShell>
        <div className="surface !p-10 text-center">
          <AlertTriangle className="w-8 h-8 mx-auto text-rust" />
          <h2 className="mt-3 font-display text-xl font-semibold">
            Не удалось загрузить экзамен
          </h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">{error}</p>
        </div>
      </PageShell>
    );
  }

  if (!exam || !section) {
    return (
      <PageShell>
        <Skeleton className="h-10 w-64 mb-4" />
        <Skeleton className="h-32 mb-4" />
        <Skeleton className="h-64" />
      </PageShell>
    );
  }

  return <TakeUI
    exam={exam}
    sectionIdx={sectionIdx}
    setAnswers={setAnswers}
    answers={answers}
    secondsLeft={secondsLeft}
    submitting={submitting}
    showConfirm={showConfirm}
    setShowConfirm={setShowConfirm}
    onAdvance={advance}
    onSubmit={submit}
  />;
}

/* ============================================================ */
/*  Presentation                                                 */
/* ============================================================ */
function TakeUI({
  exam,
  sectionIdx,
  answers,
  setAnswers,
  secondsLeft,
  submitting,
  showConfirm,
  setShowConfirm,
  onAdvance,
  onSubmit
}: {
  exam: ExamForTaking;
  sectionIdx: number;
  answers: Record<string, AnswerValue>;
  setAnswers: React.Dispatch<React.SetStateAction<Record<string, AnswerValue>>>;
  secondsLeft: number;
  submitting: boolean;
  showConfirm: boolean;
  setShowConfirm: (v: boolean) => void;
  onAdvance: () => void;
  onSubmit: () => void;
}) {
  const section = exam.sections[sectionIdx];
  const isLast = sectionIdx + 1 >= exam.sections.length;
  const meta = sectionMeta(section.name);

  // Resolve shared contexts: an item with sharedContextId reuses the context
  // of an earlier item with that id.
  const contextById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const sec of exam.sections) {
      for (const it of sec.items) {
        if (it.context) map[it.id] = it.context;
      }
    }
    return map;
  }, [exam]);

  const setItemAnswer = (itemId: string) => (v: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [itemId]: v }));
  };

  const sectionAnswered = section.items.filter((it) => {
    const v = answers[it.id];
    if (v === null || v === undefined) return false;
    if (typeof v === "string") return v.trim().length > 0;
    if (Array.isArray(v)) return v.some((x) => x !== null && x !== undefined);
    return true;
  }).length;

  const totalAnswered = countAnswered(answers);
  const totalItems = exam.sections.reduce((s, x) => s + x.items.length, 0);

  // Ten-second warning toast
  const lowTime = secondsLeft <= 60 && secondsLeft > 0;

  return (
    <PageShell>
      {/* ============ Sticky exam header ============ */}
      <header className="surface !p-0 mb-6 sticky top-[64px] z-20 overflow-hidden">
        {/* Top row */}
        <div className="px-5 py-3 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <LevelBadge level={exam.level} solid />
            <h1 className="font-display font-semibold text-lg truncate">
              {exam.title}
            </h1>
          </div>

          <div className="flex items-center gap-1 ml-auto">
            {/* Timer */}
            <div
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono tabular-nums text-base font-semibold",
                lowTime
                  ? "bg-rust text-white animate-pulse"
                  : "bg-paper-100 dark:bg-ink-700"
              )}
              aria-live="polite"
            >
              <Clock className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
            <span className="hidden sm:inline-block font-mono text-[11px] tracking-widest text-ink-400 font-semibold ml-2">
              {totalAnswered}/{totalItems}
            </span>
          </div>
        </div>

        {/* Section progress strip */}
        <div className="border-t border-ink-900/10 dark:border-white/8 grid grid-cols-4">
          {exam.sections.map((s, i) => {
            const meta = sectionMeta(s.name);
            const state =
              i < sectionIdx ? "done" : i === sectionIdx ? "current" : "future";
            return (
              <div
                key={s.id}
                className={cn(
                  "px-3 py-2 flex items-center gap-2 border-r last:border-r-0 border-ink-900/10 dark:border-white/8 text-[12px]",
                  state === "current" && "bg-marigold-500/10",
                  state === "done" && "text-ink-400"
                )}
              >
                <span aria-hidden className="text-base">
                  {meta.emoji}
                </span>
                <span
                  className={cn(
                    "font-display font-semibold truncate",
                    state === "current" && "text-marigold-700 dark:text-marigold-300"
                  )}
                >
                  {s.name}
                </span>
                <span
                  className={cn(
                    "ml-auto w-2 h-2 rounded-full shrink-0",
                    state === "done" && "bg-moss",
                    state === "current" && "bg-marigold-500 animate-pulse",
                    state === "future" && "bg-ink-300/40"
                  )}
                  aria-hidden
                />
              </div>
            );
          })}
        </div>
      </header>

      {/* ============ Section header ============ */}
      <motion.section
        key={section.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <div className="mb-6">
          <span className="label-eyebrow">
            Часть {sectionIdx + 1} из {exam.sections.length} · {meta.ru}
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            <span aria-hidden className="mr-2">{meta.emoji}</span>
            {section.name}
          </h2>
          <p className="mt-2 text-ink-600 dark:text-ink-200 max-w-3xl">
            {section.description}
          </p>
          <div className="mt-3 text-[12px] font-mono text-ink-500 dark:text-ink-300 tabular-nums">
            {section.items.length} заданий · {section.durationMinutes} мин · макс {section.maxScore} баллов
          </div>
        </div>

        {/* ============ Items ============ */}
        <div className="space-y-5">
          {section.items.map((item: SafeItem, i: number) => (
            <ExamItem
              key={item.id}
              item={item}
              index={i}
              total={section.items.length}
              sharedContext={
                item.sharedContextId
                  ? contextById[item.sharedContextId]
                  : undefined
              }
              value={answers[item.id] ?? null}
              onChange={setItemAnswer(item.id)}
            />
          ))}
        </div>

        {/* ============ Footer / advance ============ */}
        <div className="mt-8 flex items-center justify-between gap-4 flex-wrap pb-12">
          <div className="text-sm text-ink-500 dark:text-ink-300">
            В этой части отвечено{" "}
            <b className="font-mono tabular-nums text-ink-700 dark:text-paper-100">
              {sectionAnswered}/{section.items.length}
            </b>
            . Назад вернуться нельзя.
          </div>
          <button
            onClick={() => setShowConfirm(true)}
            disabled={submitting}
            className="btn-primary !py-3 !px-5"
          >
            {isLast ? (
              submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Отправка…
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Завершить экзамен
                </>
              )
            ) : (
              <>
                Следующая часть <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </motion.section>

      {/* ============ Confirm dialog ============ */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center px-4"
            onClick={() => setShowConfirm(false)}
          >
            <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md surface !p-6"
            >
              <button
                onClick={() => setShowConfirm(false)}
                className="absolute top-3 right-3 text-ink-400 hover:text-ink-700"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="label-eyebrow">
                {isLast ? "Завершение экзамена" : "Переход к следующей части"}
              </span>
              <div className="rule-accent my-3" />
              <p className="text-sm text-ink-700 dark:text-paper-100 leading-relaxed">
                {isLast ? (
                  <>
                    После отправки экзамена изменить ответы будет нельзя. AI
                    оценит письмо и устную часть по рубрикам уровня{" "}
                    <b>{exam.level}</b>.
                  </>
                ) : (
                  <>
                    Назад вернуться к этой части будет нельзя. Время на
                    следующую часть начнётся сразу после перехода.
                  </>
                )}
              </p>
              {!isLast && sectionAnswered < section.items.length && (
                <p className="mt-3 text-sm text-rust">
                  Без ответа: {section.items.length - sectionAnswered} из{" "}
                  {section.items.length}.
                </p>
              )}
              <div className="mt-5 flex gap-2 justify-end">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="btn-ghost"
                >
                  Отмена
                </button>
                <button
                  onClick={() => {
                    setShowConfirm(false);
                    if (isLast) onSubmit();
                    else onAdvance();
                  }}
                  className="btn-primary"
                >
                  {isLast ? "Отправить" : "Продолжить"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
