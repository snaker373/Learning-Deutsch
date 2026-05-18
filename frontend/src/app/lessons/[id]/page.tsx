"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { LESSONS } from "@/lib/mock-data";
import { useAuth } from "@/lib/store";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Sparkles, Trophy } from "lucide-react";

interface Question {
  prompt: string;
  options: string[];
  correct: number;
  explain: string;
}

const QUIZ: Question[] = [
  {
    prompt: "Ich ___ heute in die Schule.",
    options: ["gehen", "gehst", "gehe", "geht"],
    correct: 2,
    explain: "ich gehe — 1-е лицо ед.ч. в Präsens."
  },
  {
    prompt: "Das ___ ein Buch.",
    options: ["bin", "bist", "ist", "sind"],
    correct: 2,
    explain: "es/das ist — глагол sein в 3-м лице ед.ч."
  },
  {
    prompt: "Wir ___ nach Berlin gefahren.",
    options: ["haben", "sind", "habt", "seid"],
    correct: 1,
    explain: "fahren — глагол движения, Perfekt с sein."
  }
];

export default function LessonDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const lesson = useMemo(() => LESSONS.find((l) => l.id === id) ?? LESSONS[0], [id]);
  const addXp = useAuth((s) => s.addXp);

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);

  const q = QUIZ[step];
  const correctCount = answers.filter(Boolean).length;

  const submitAnswer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => [...a, i === q.correct]);
  };

  const next = () => {
    setPicked(null);
    if (step + 1 >= QUIZ.length) {
      setDone(true);
      addXp(lesson.xp);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <PageShell>
      <Link
        href="/lessons"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-500 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Все уроки
      </Link>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        <GlassCard variant="strong">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">{lesson.title}</h1>
            <LevelBadge level={lesson.level} />
          </div>
          <p className="text-slate-600 dark:text-slate-300 mt-1">{lesson.description}</p>

          <div className="mt-6 h-1 bg-slate-200/60 dark:bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full bg-neon-gradient transition-all"
              style={{ width: `${((done ? QUIZ.length : step) / QUIZ.length) * 100}%` }}
            />
          </div>

          <div className="mt-8">
            <AnimatePresence mode="wait">
              {!done ? (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="text-xs text-slate-500 mb-2">
                    Вопрос {step + 1} / {QUIZ.length}
                  </div>
                  <div className="text-xl font-semibold mb-5">{q.prompt}</div>
                  <div className="grid sm:grid-cols-2 gap-3">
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
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 glass p-4 flex gap-3"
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
                      {step + 1 >= QUIZ.length ? "Завершить" : "Дальше"}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-10"
                >
                  <div className="w-20 h-20 mx-auto rounded-full bg-neon-gradient flex items-center justify-center text-white shadow-glow animate-float">
                    <Trophy className="w-10 h-10" />
                  </div>
                  <h2 className="text-2xl font-bold mt-4">Sehr gut! 🎉</h2>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">
                    {correctCount} / {QUIZ.length} верных · +{lesson.xp} XP
                  </p>
                  <div className="mt-6 flex justify-center gap-3">
                    <Link href="/lessons" className="btn-ghost">
                      К урокам
                    </Link>
                    <Link href="/chat" className="btn-primary">
                      Закрепить с AI
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <h3 className="font-semibold mb-3">О уроке</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>📖 Категория: <b className="capitalize">{lesson.category}</b></li>
            <li>⏱ Длительность: <b>{lesson.duration} мин</b></li>
            <li>⭐ Награда: <b className="neon-text">+{lesson.xp} XP</b></li>
            <li>🤖 AI проверяет ответы и объясняет ошибки</li>
          </ul>
        </GlassCard>
      </div>
    </PageShell>
  );
}
