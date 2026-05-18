"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { useToast } from "@/components/toast";
import { PLACEMENT_QUESTIONS, LEVELS } from "@/lib/mock-data";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Brain,
  Lock,
  AlertTriangle
} from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------- */
/*  Strict cascade detector                                       */
/* -------------------------------------------------------------- */
/**
 * The placement test is a *gate*, not a percentage. It mirrors how real
 * exams stack: B1 doesn't make sense unless A2 is solid, B2 is meaningless
 * without B1, etc. So we scan A1 → C1 in order and keep advancing only
 * while each tier is passed (≥ 1 of 2 questions). The user's CEFR =
 * highest tier they passed *consecutively*. If they get C1 right but
 * fail A1, they get A1 — exactly as a real test would.
 */

interface TierResult {
  level: Level;
  correct: number;
  total: number;
  passed: boolean;
}

const CASCADE: Level[] = ["A1", "A2", "B1", "B2", "C1"];
/** A tier is "passed" if at least this many of its questions are correct. */
const PASS_THRESHOLD = 1; // 1 of 2

interface CascadeOutcome {
  level: Level;
  /** True if the user failed a tier *before* reaching their highest score.
   *  e.g. correct on C1 but failed A1 → blocked = true at A1. */
  blocked: boolean;
  /** The tier where the cascade was broken (or last passed). */
  blockedAt?: Level;
  tiers: TierResult[];
}

function computeOutcome(
  answers: { correct: boolean; level: Level }[]
): CascadeOutcome {
  const tiers: TierResult[] = CASCADE.map((lvl) => {
    const ofLvl = answers.filter((a) => a.level === lvl);
    const correct = ofLvl.filter((a) => a.correct).length;
    return {
      level: lvl,
      correct,
      total: ofLvl.length,
      passed: ofLvl.length > 0 && correct >= PASS_THRESHOLD
    };
  });

  // Walk the cascade. Stop the moment any tier fails.
  let highest: Level = "A1";
  let stoppedAt: Level | undefined;
  let stopped = false;
  for (const t of tiers) {
    if (t.passed) {
      highest = t.level;
    } else {
      stoppedAt = t.level;
      stopped = true;
      break;
    }
  }

  // Did the user score on a higher tier than they reached?
  // That's the "blocked" case — we want to surface it on the result page.
  const lastPassedIdx = CASCADE.indexOf(highest);
  const scoredHigher = tiers.some(
    (t, i) => i > lastPassedIdx && t.correct > 0
  );

  // Edge case: didn't pass even A1 → user is below A1 in skill, but we
  // still suggest A1 as a starting point.
  if (!tiers[0].passed) {
    return {
      level: "A1",
      blocked: scoredHigher,
      blockedAt: stoppedAt,
      tiers
    };
  }

  return {
    level: highest,
    blocked: stopped && scoredHigher,
    blockedAt: stoppedAt,
    tiers
  };
}

/* -------------------------------------------------------------- */
/*  Page                                                          */
/* -------------------------------------------------------------- */
export default function OnboardingPage() {
  const router = useRouter();
  const toast = useToast();
  const { user, setAuth } = useAuth();

  const [stage, setStage] = useState<"intro" | "quiz" | "result">("intro");
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<{ correct: boolean; level: Level }[]>([]);

  const total = PLACEMENT_QUESTIONS.length;
  const q = PLACEMENT_QUESTIONS[step];

  const outcome = useMemo(() => computeOutcome(answers), [answers]);
  const correctCount = answers.filter((a) => a.correct).length;

  const submitAnswer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((arr) => [
      ...arr,
      { correct: i === q.correct, level: q.level }
    ]);
  };

  const next = () => {
    setPicked(null);
    if (step + 1 >= total) {
      setStage("result");
    } else {
      setStep(step + 1);
    }
  };

  const applyLevel = () => {
    if (user) {
      const token =
        (typeof window !== "undefined" && localStorage.getItem("ld_token")) ||
        "demo";
      setAuth(token, { ...user, level: outcome.level });
      toast.success(`Уровень установлен: ${outcome.level}`);
      router.push("/dashboard");
    } else {
      toast.info(
        `Твой уровень: ${outcome.level}. Зарегистрируйся, чтобы сохранить.`
      );
      router.push("/register");
    }
  };

  const restart = () => {
    setStage("quiz");
    setStep(0);
    setAnswers([]);
    setPicked(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between max-w-5xl mx-auto w-full">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            {stage === "intro" && (
              <Intro key="intro" total={total} onStart={() => setStage("quiz")} />
            )}
            {stage === "quiz" && (
              <Quiz
                key="quiz"
                step={step}
                total={total}
                question={q}
                picked={picked}
                onPick={submitAnswer}
                onNext={next}
              />
            )}
            {stage === "result" && (
              <Result
                key="result"
                outcome={outcome}
                correctCount={correctCount}
                total={total}
                authenticated={!!user}
                onApply={applyLevel}
                onRestart={restart}
              />
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* ============================================================== */
/*  Intro                                                         */
/* ============================================================== */
function Intro({ total, onStart }: { total: number; onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
    >
      <article className="surface !p-10 text-center">
        <div className="w-16 h-16 mx-auto rounded-md bg-marigold-500 flex items-center justify-center text-white">
          <Brain className="w-8 h-8" />
        </div>

        <span className="label-eyebrow inline-block mt-5">Placement Test</span>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.05]">
          Узнай свой <span className="italic text-marigold-500">уровень</span>
        </h1>

        <p className="mt-4 text-ink-600 dark:text-ink-200 max-w-md mx-auto">
          Короткий тест на {total} вопросов: по 2 на каждый уровень от A1 до C1.
          Чтобы получить, скажем, B2 — нужно справиться с A1, A2 и B1.
        </p>

        {/* Cascade explainer */}
        <div className="mt-8 surface-2 !p-5 text-left">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-marigold-500 shrink-0 mt-0.5" />
            <div className="text-sm text-ink-700 dark:text-paper-100 leading-relaxed">
              <b>Как это работает:</b> уровни идут каскадом. Если ты решил
              задание на C1, но завалил A1 — мы дадим A1, потому что серьёзный
              C1 без основ невозможен. Это честнее, чем «угадать сложное и
              получить высокий уровень».
            </div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 mt-6">
          {LEVELS.slice(0, 5).map((l) => (
            <div
              key={l.code}
              className="surface-2 !p-3 text-center"
              title={l.description}
            >
              <LevelBadge level={l.code} />
              <div className="text-[10px] uppercase tracking-widest text-ink-400 font-semibold mt-2">
                2 вопр.
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={onStart} className="btn-primary text-base !px-7 !py-3">
            Начать тест <ArrowRight className="w-4 h-4" />
          </button>
          <Link href="/dashboard" className="btn-ghost text-base !px-7 !py-3">
            Пропустить
          </Link>
        </div>
        <p className="text-xs text-ink-500 dark:text-ink-300 mt-4">~3 минуты</p>
      </article>
    </motion.div>
  );
}

/* ============================================================== */
/*  Quiz                                                          */
/* ============================================================== */
function Quiz({
  step,
  total,
  question,
  picked,
  onPick,
  onNext
}: {
  step: number;
  total: number;
  question: (typeof PLACEMENT_QUESTIONS)[number];
  picked: number | null;
  onPick: (i: number) => void;
  onNext: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
    >
      <article className="surface !p-6 sm:!p-8">
        {/* Progress */}
        <div className="flex items-center justify-between text-xs text-ink-500 dark:text-ink-300 mb-2">
          <span className="font-mono tabular-nums">
            Вопрос <b className="text-ink-700 dark:text-paper-100">{step + 1}</b> / {total}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="label-eyebrow !text-[10px]">Уровень</span>
            <LevelBadge level={question.level} />
          </span>
        </div>
        <div className="h-1 bg-ink-900/8 dark:bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-marigold-500"
            initial={false}
            animate={{ width: `${(step / total) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="mt-7"
          >
            <p className="font-display text-2xl sm:text-3xl font-semibold leading-snug whitespace-pre-line text-ink-900 dark:text-paper-50">
              {question.prompt}
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mt-6">
              {question.options.map((opt, i) => {
                const isCorrect = i === question.correct;
                const isPicked = picked === i;
                const showState = picked !== null;
                return (
                  <button
                    key={i}
                    disabled={showState}
                    onClick={() => onPick(i)}
                    className={cn(
                      "p-4 rounded-md border-2 text-left text-sm font-medium transition flex items-center gap-3",
                      showState && isCorrect && "border-moss bg-moss/10",
                      showState && isPicked && !isCorrect && "border-rust bg-rust/10",
                      !showState &&
                        "border-ink-900/10 dark:border-white/10 hover:border-marigold-500/40 bg-paper-50 dark:bg-ink-800"
                    )}
                  >
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full border-2 flex items-center justify-center font-mono text-[11px] font-semibold shrink-0",
                        showState && isCorrect && "border-moss bg-moss text-white",
                        showState && isPicked && !isCorrect && "border-rust bg-rust text-white",
                        !showState &&
                          "border-ink-900/20 dark:border-white/15 text-ink-500"
                      )}
                      aria-hidden
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {showState && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-moss" />
                    )}
                    {showState && isPicked && !isCorrect && (
                      <XCircle className="w-4 h-4 text-rust" />
                    )}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 surface-2 !p-4 flex gap-3"
              >
                <Sparkles className="w-5 h-5 text-marigold-500 shrink-0 mt-0.5" />
                <div className="text-sm">
                  <span className="label-eyebrow">AI объясняет</span>
                  <p className="text-ink-700 dark:text-paper-100 mt-1">
                    {question.explain}
                  </p>
                </div>
              </motion.div>
            )}

            <div className="mt-7 flex justify-end">
              <button
                onClick={onNext}
                disabled={picked === null}
                className="btn-primary"
              >
                {step + 1 >= total ? "Показать результат" : "Дальше"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </article>
    </motion.div>
  );
}

/* ============================================================== */
/*  Result                                                        */
/* ============================================================== */
function Result({
  outcome,
  correctCount,
  total,
  authenticated,
  onApply,
  onRestart
}: {
  outcome: CascadeOutcome;
  correctCount: number;
  total: number;
  authenticated: boolean;
  onApply: () => void;
  onRestart: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
    >
      <article className="surface !p-8 sm:!p-10">
        <span className="label-eyebrow">Результат</span>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
          Твой уровень —{" "}
          <span className="italic text-marigold-500">{outcome.level}</span>
        </h2>
        <p className="mt-2 text-ink-600 dark:text-ink-200 font-mono tabular-nums text-sm">
          {correctCount} из {total} верных ответов
        </p>

        {/* Cascade ladder */}
        <div className="mt-8">
          <span className="label-eyebrow">Каскад уровней</span>
          <div className="rule-accent my-3" />

          <div className="grid grid-cols-5 gap-2">
            {outcome.tiers.map((t) => {
              const isAchieved = CASCADE.indexOf(t.level) <= CASCADE.indexOf(outcome.level);
              const isFinal = t.level === outcome.level;
              const isLocked =
                outcome.blocked && CASCADE.indexOf(t.level) > CASCADE.indexOf(outcome.level);

              return (
                <div
                  key={t.level}
                  className={cn(
                    "surface-2 !p-3 text-center transition",
                    isFinal && "ring-2 ring-marigold-500 bg-marigold-100 dark:bg-marigold-500/10",
                    !isAchieved && !isLocked && "opacity-60",
                    isLocked && "opacity-50"
                  )}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {isLocked ? (
                      <Lock className="w-3 h-3 text-ink-400" />
                    ) : isAchieved ? (
                      <CheckCircle2 className="w-3 h-3 text-moss" />
                    ) : (
                      <XCircle className="w-3 h-3 text-ink-300" />
                    )}
                    <LevelBadge level={t.level} />
                  </div>
                  <div className="font-mono text-[11px] tabular-nums mt-1.5 font-semibold">
                    {t.correct}
                    <span className="text-ink-400">/{t.total}</span>
                  </div>
                  <div
                    className={cn(
                      "text-[10px] uppercase tracking-widest font-semibold mt-1",
                      t.passed ? "text-moss" : isLocked ? "text-ink-400" : "text-rust"
                    )}
                  >
                    {t.passed ? "ок" : isLocked ? "заблок." : "не сдан"}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cascade explanation if blocked */}
          {outcome.blocked && outcome.blockedAt && (
            <div className="mt-5 rounded-md border-l-2 border-rust bg-rust/5 dark:bg-rust/10 p-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-rust shrink-0 mt-0.5" />
                <div className="text-sm text-ink-700 dark:text-paper-100">
                  <p>
                    Ты решил задания на более высоких уровнях, но не сдал{" "}
                    <b>{outcome.blockedAt}</b>. Без этой базы дать тебе{" "}
                    <b>{outcome.blockedAt === "A1" ? "A2" : "более высокий"}</b>{" "}
                    было бы нечестно — поэтому твой текущий уровень{" "}
                    <b className="text-marigold-700 dark:text-marigold-300">
                      {outcome.level}
                    </b>
                    .
                  </p>
                  <p className="mt-2 text-ink-500 dark:text-ink-300 text-xs">
                    Подкрепи основы — и тест откроет следующие уровни.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!outcome.blocked && outcome.level !== "A1" && (
            <div className="mt-5 rounded-md border-l-2 border-moss bg-moss/5 dark:bg-moss/10 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-moss shrink-0 mt-0.5" />
                <div className="text-sm text-ink-700 dark:text-paper-100">
                  Все предыдущие тиры пройдены последовательно — уровень
                  присвоен честно, без перескоков.
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="mt-6 text-sm text-ink-500 dark:text-ink-300">
          Платформа адаптирует уроки, чат, упражнения и словарь под{" "}
          <b className="text-ink-700 dark:text-paper-100">{outcome.level}</b>.
          Ты всегда сможешь изменить уровень в настройках.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={onApply} className="btn-primary text-base !px-7 !py-3">
            {authenticated ? "Применить" : "Зарегистрироваться"}
            <ArrowRight className="w-4 h-4" />
          </button>
          <button onClick={onRestart} className="btn-ghost text-base !px-7 !py-3">
            Пройти заново
          </button>
        </div>
      </article>
    </motion.div>
  );
}
