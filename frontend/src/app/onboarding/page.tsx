"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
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
  Trophy,
  Brain
} from "lucide-react";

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

  const detected = useMemo<Level>(() => {
    if (answers.length === 0) return "A1";
    // Highest level where the user got at least one correct + 70%+ of questions at that level correct
    const byLevel: Record<Level, { total: number; correct: number }> = {
      A1: { total: 0, correct: 0 },
      A2: { total: 0, correct: 0 },
      B1: { total: 0, correct: 0 },
      B2: { total: 0, correct: 0 },
      C1: { total: 0, correct: 0 },
      C2: { total: 0, correct: 0 }
    };
    answers.forEach((a) => {
      byLevel[a.level].total += 1;
      if (a.correct) byLevel[a.level].correct += 1;
    });
    const order: Level[] = ["C1", "B2", "B1", "A2", "A1"];
    for (const lvl of order) {
      const b = byLevel[lvl];
      if (b.total > 0 && b.correct / b.total >= 0.5) return lvl;
    }
    return "A1";
  }, [answers]);

  const correctCount = answers.filter((a) => a.correct).length;

  const submitAnswer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((arr) => [...arr, { correct: i === q.correct, level: q.level }]);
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
      const token = (typeof window !== "undefined" && localStorage.getItem("ld_token")) || "demo";
      setAuth(token, { ...user, level: detected });
      toast.success(`Уровень установлен: ${detected}`);
      router.push("/dashboard");
    } else {
      // No account yet — push them to register with detected level pre-filled
      toast.info(`Твой уровень: ${detected}. Зарегистрируйся, чтобы сохранить.`);
      router.push("/register");
    }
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
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
              >
                <GlassCard variant="strong" glow className="text-center p-10">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-neon-gradient flex items-center justify-center text-white shadow-glow animate-pulse-glow">
                    <Brain className="w-8 h-8" />
                  </div>
                  <h1 className="text-3xl font-bold mt-5">
                    Узнай свой <span className="neon-text">уровень</span>
                  </h1>
                  <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    Короткий тест на {total} вопросов. AI определит твой CEFR
                    от A1 до C1 и адаптирует обучение под тебя.
                  </p>

                  <div className="grid grid-cols-3 gap-3 mt-8 text-sm">
                    {LEVELS.slice(0, 6).map((l) => (
                      <div key={l.code} className="glass !p-3 text-center">
                        <LevelBadge level={l.code} />
                        <div className="text-xs font-semibold mt-2">{l.title}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button
                      className="btn-primary text-base px-7 py-3"
                      onClick={() => setStage("quiz")}
                    >
                      Начать тест <ArrowRight className="w-4 h-4" />
                    </button>
                    <Link href="/dashboard" className="btn-ghost text-base px-7 py-3">
                      Пропустить
                    </Link>
                  </div>
                  <p className="text-xs text-slate-500 mt-4">~3 минуты</p>
                </GlassCard>
              </motion.div>
            )}

            {stage === "quiz" && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
              >
                <GlassCard variant="strong">
                  {/* Progress */}
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                    <span>
                      Вопрос <b>{step + 1}</b> / {total}
                    </span>
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-brand-500" />
                      Уровень вопроса: <LevelBadge level={q.level} className="ml-1" />
                    </span>
                  </div>
                  <div className="h-1 bg-slate-200/60 dark:bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-neon-gradient"
                      initial={false}
                      animate={{ width: `${((step) / total) * 100}%` }}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="mt-6"
                    >
                      <div className="text-xl sm:text-2xl font-semibold leading-relaxed">
                        {q.prompt}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3 mt-6">
                        {q.options.map((opt, i) => {
                          const isCorrect = i === q.correct;
                          const isPicked = picked === i;
                          const showState = picked !== null;
                          return (
                            <button
                              key={i}
                              disabled={showState}
                              onClick={() => submitAnswer(i)}
                              className={`p-4 rounded-xl border-2 text-left font-medium transition ${
                                showState && isCorrect
                                  ? "border-emerald-500 bg-emerald-500/10"
                                  : showState && isPicked
                                  ? "border-rose-500 bg-rose-500/10"
                                  : "border-slate-200 dark:border-white/10 hover:border-brand-400 bg-white/40 dark:bg-white/5"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{opt}</span>
                                {showState && isCorrect && (
                                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                )}
                                {showState && isPicked && !isCorrect && (
                                  <XCircle className="w-5 h-5 text-rose-500" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {picked !== null && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-5 glass !p-4 flex gap-3"
                        >
                          <Sparkles className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <div className="font-semibold mb-1">AI объясняет:</div>
                            <div className="text-slate-600 dark:text-slate-300">{q.explain}</div>
                          </div>
                        </motion.div>
                      )}

                      <div className="mt-6 flex justify-end">
                        <button
                          onClick={next}
                          disabled={picked === null}
                          className="btn-primary"
                        >
                          {step + 1 >= total ? "Показать результат" : "Дальше"}
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </GlassCard>
              </motion.div>
            )}

            {stage === "result" && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <GlassCard variant="strong" glow className="text-center p-10 relative overflow-hidden">
                  <div className="absolute -inset-10 bg-neon-gradient opacity-15 blur-3xl pointer-events-none" />
                  <div className="relative">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-neon-gradient flex items-center justify-center text-white shadow-glow animate-float">
                      <Trophy className="w-10 h-10" />
                    </div>
                    <h2 className="text-3xl font-bold mt-6">
                      Твой уровень — <span className="neon-text">{detected}</span>
                    </h2>
                    <div className="mt-2 text-slate-600 dark:text-slate-300">
                      {correctCount} из {total} правильных ответов
                    </div>

                    <div className="mt-6 flex justify-center">
                      <LevelBadge level={detected} className="text-2xl px-6 py-3" />
                    </div>

                    <p className="mt-6 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      AI будет адаптировать уроки, чат и упражнения под твой уровень.
                      Ты всегда сможешь изменить его в настройках.
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                      <button onClick={applyLevel} className="btn-primary text-base px-7 py-3">
                        {user ? "Применить" : "Зарегистрироваться"}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setStage("quiz");
                          setStep(0);
                          setAnswers([]);
                          setPicked(null);
                        }}
                        className="btn-ghost text-base px-7 py-3"
                      >
                        Пройти заново
                      </button>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
