"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { useToast } from "@/components/toast";
import { useAuth, type Level } from "@/lib/store";
import { LISTENING_CLIPS, type ListeningClip } from "@/lib/mock-data";
import {
  Play,
  Pause,
  Headphones,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Volume2,
  Languages
} from "lucide-react";

export default function ListeningPage() {
  const toast = useToast();
  const addXp = useAuth((s) => s.addXp);

  const [filter, setFilter] = useState<Level | "ALL">("ALL");
  const clips = useMemo(
    () => (filter === "ALL" ? LISTENING_CLIPS : LISTENING_CLIPS.filter((c) => c.level === filter)),
    [filter]
  );
  const [idx, setIdx] = useState(0);
  const clip: ListeningClip | undefined = clips[idx];

  const [playing, setPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [played, setPlayed] = useState(false);

  // Reset state when clip changes
  useEffect(() => {
    setPlaying(false);
    setShowTranscript(false);
    setShowTranslation(false);
    setPicked(null);
    setPlayed(false);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [idx, filter]);

  const play = () => {
    if (!clip) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Браузер не поддерживает синтез речи");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clip.transcript);
    u.lang = "de-DE";
    u.rate = 0.9;
    u.onend = () => {
      setPlaying(false);
      setPlayed(true);
    };
    u.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const stop = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  };

  const submit = (i: number) => {
    if (picked !== null || !clip) return;
    setPicked(i);
    if (i === clip.question.correct) {
      addXp(15);
      toast.xp("+15 XP", "Правильный ответ!");
    } else {
      toast.error("Не совсем", "AI объяснил, что было правильно.");
    }
  };

  const next = () => {
    setIdx((i) => (i + 1) % Math.max(1, clips.length));
  };

  const reset = () => {
    setPicked(null);
    setShowTranscript(false);
    setShowTranslation(false);
    setPlayed(false);
  };

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Listening Practice</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Слушай немецкую речь и отвечай на вопросы. Используется синтез речи браузера.
        </p>
      </div>

      {/* Level filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          onClick={() => {
            setFilter("ALL");
            setIdx(0);
          }}
          className={`px-3 py-1.5 rounded-xl text-sm font-medium transition ${
            filter === "ALL" ? "bg-neon-gradient text-white shadow-glow" : "btn-ghost"
          }`}
        >
          Все
        </button>
        {(["A1", "A2", "B1", "B2", "C1"] as Level[]).map((l) => (
          <button
            key={l}
            onClick={() => {
              setFilter(l);
              setIdx(0);
            }}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition ${
              filter === l ? "bg-neon-gradient text-white shadow-glow" : "btn-ghost"
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {!clip ? (
        <GlassCard className="text-center py-16">
          <div className="text-5xl mb-3">🎧</div>
          <p className="text-slate-500">Нет клипов для выбранного уровня</p>
        </GlassCard>
      ) : (
        <div className="grid lg:grid-cols-[1fr_320px] gap-5">
          <GlassCard variant="strong" className="flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{clip.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Спикер: <b>{clip.speaker}</b> · {clip.durationSec} сек
                </p>
              </div>
              <LevelBadge level={clip.level} />
            </div>

            {/* Player */}
            <div className="relative mt-6 mb-2 glass !p-6 flex flex-col items-center">
              <div className="absolute inset-0 bg-neon-gradient opacity-10 rounded-2xl pointer-events-none" />
              <div className="relative flex items-center gap-2 mb-4">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full bg-gradient-to-t from-brand-500 to-accent-purple transition-all ${
                      playing ? "animate-pulse" : ""
                    }`}
                    style={{
                      height: `${10 + ((i * 7) % 40)}px`,
                      animationDelay: `${i * 60}ms`,
                      opacity: playing ? 1 : 0.4
                    }}
                  />
                ))}
              </div>

              <button
                onClick={playing ? stop : play}
                className="relative w-20 h-20 rounded-full bg-neon-gradient text-white shadow-glow flex items-center justify-center hover:scale-105 active:scale-95 transition"
                aria-label={playing ? "Stop" : "Play"}
              >
                {playing ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
                {playing && (
                  <span className="absolute inset-0 rounded-full bg-brand-500/40 animate-ping" />
                )}
              </button>
              <div className="text-xs text-slate-500 mt-3">
                {playing ? "Слушай внимательно…" : played ? "Можешь прослушать ещё раз" : "Нажми, чтобы прослушать"}
              </div>
            </div>

            {/* Toggleable helpers */}
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={() => setShowTranscript((v) => !v)}
                className={`btn-ghost text-sm ${showTranscript ? "ring-2 ring-brand-500/40" : ""}`}
              >
                {showTranscript ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                Транскрипт
              </button>
              <button
                onClick={() => setShowTranslation((v) => !v)}
                className={`btn-ghost text-sm ${showTranslation ? "ring-2 ring-brand-500/40" : ""}`}
              >
                <Languages className="w-4 h-4" /> Перевод
              </button>
              <button onClick={reset} className="btn-ghost text-sm ml-auto">
                <RotateCcw className="w-4 h-4" /> Сброс
              </button>
            </div>

            <AnimatePresence>
              {showTranscript && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="glass !p-4 mt-3 text-sm leading-relaxed">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                      Transkript
                    </div>
                    {clip.transcript}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {showTranslation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="glass !p-4 mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                      Перевод
                    </div>
                    {clip.translation}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Question */}
            <div className="mt-6 pt-6 border-t border-slate-200/50 dark:border-white/5">
              <div className="flex items-center gap-2 text-sm font-semibold mb-3">
                <Sparkles className="w-4 h-4 text-brand-500" />
                Вопрос на понимание
              </div>
              <div className="text-lg font-medium">{clip.question.prompt}</div>

              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                {clip.question.options.map((opt, i) => {
                  const isCorrect = i === clip.question.correct;
                  const isPicked = picked === i;
                  const showState = picked !== null;
                  return (
                    <button
                      key={i}
                      disabled={showState}
                      onClick={() => submit(i)}
                      className={`p-4 rounded-xl border-2 text-left font-medium transition ${
                        showState && isCorrect
                          ? "border-emerald-500 bg-emerald-500/10"
                          : showState && isPicked
                          ? "border-rose-500 bg-rose-500/10"
                          : "border-slate-200 dark:border-white/10 hover:border-brand-400 bg-white/40 dark:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{opt}</span>
                        {showState && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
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
                    <div className="text-slate-600 dark:text-slate-300">{clip.question.explain}</div>
                  </div>
                </motion.div>
              )}

              {picked !== null && (
                <div className="mt-5 flex justify-end">
                  <button onClick={next} className="btn-primary">
                    Следующий клип <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </GlassCard>

          {/* Sidebar */}
          <div className="space-y-4">
            <GlassCard>
              <div className="flex items-center gap-2 mb-3">
                <Headphones className="w-4 h-4 text-brand-500" />
                <h3 className="font-semibold">Все клипы</h3>
              </div>
              <ul className="space-y-1.5">
                {clips.map((c, i) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setIdx(i)}
                      className={`w-full flex items-center gap-2 p-2 rounded-lg text-left transition ${
                        i === idx
                          ? "bg-neon-gradient text-white shadow-glow"
                          : "hover:bg-white/60 dark:hover:bg-white/5"
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="flex-1 text-sm font-medium truncate">{c.title}</span>
                      <LevelBadge level={c.level} className="text-[10px] px-1.5 py-0.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </GlassCard>

            <GlassCard>
              <h3 className="font-semibold mb-3">Советы</h3>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                <li>👂 Слушай 2–3 раза, не подсматривая транскрипт.</li>
                <li>📝 Открывай транскрипт только после ответа.</li>
                <li>🌍 Перевод — последний шаг, чтобы свериться.</li>
                <li>🔁 Повторяй вслух за спикером — улучшит акцент.</li>
              </ul>
            </GlassCard>
          </div>
        </div>
      )}
    </PageShell>
  );
}
