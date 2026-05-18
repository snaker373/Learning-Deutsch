"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { GlassCard } from "@/components/glass-card";
import {
  Sparkles,
  MessageSquare,
  Mic,
  BookOpen,
  Trophy,
  Brain,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageSquare,
    title: "AI-собеседник",
    text: "Живой чат на немецком — AI исправляет ошибки и объясняет грамматику в реальном времени."
  },
  {
    icon: Brain,
    title: "Адаптивное обучение",
    text: "AI определяет твой уровень и подбирает упражнения под твои слабые места."
  },
  {
    icon: Mic,
    title: "Speaking Mode",
    text: "Голосовой режим: говори с AI, получай оценку произношения и слушай ответы."
  },
  {
    icon: BookOpen,
    title: "Уроки A1–C1",
    text: "Структурированный курс: грамматика, словарь, тесты и сценарии."
  },
  {
    icon: Trophy,
    title: "Геймификация",
    text: "XP, стрики, бейджи, лидерборд и ежедневные челленджи держат мотивацию."
  },
  {
    icon: Sparkles,
    title: "Реальные сценарии",
    text: "Магазин, врач, собеседование, аренда квартиры — учись тому, что пригодится."
  }
];

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login" className="btn-ghost">
            Войти
          </Link>
          <Link href="/register" className="btn-primary">
            Начать бесплатно
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="chip mb-5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Powered by GPT
            </span>
            <h1 className="text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight">
              Учи немецкий через{" "}
              <span className="neon-text">живые диалоги</span> с AI
            </h1>
            <p className="mt-6 text-lg text-slate-600 dark:text-slate-300 max-w-xl">
              Личный AI-преподаватель, который говорит, исправляет, объясняет и
              запоминает твои ошибки. Уровни A1–C1 — от первого <i>Hallo</i> до
              академического немецкого.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/register" className="btn-primary text-base px-6 py-3">
                Начать бесплатно
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/chat" className="btn-ghost text-base px-6 py-3">
                Попробовать AI Chat
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 mt-8 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Без рекламы
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Все уровни A1–C1
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 8+ сценариев
              </span>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative"
        >
          <div className="absolute -inset-6 bg-neon-gradient opacity-20 blur-3xl rounded-full" />
          <GlassCard variant="strong" className="relative">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-slate-500">AI Chat · B1</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-brand-500 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
                  Ich gehen heute in Schule.
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[85%] glass rounded-2xl rounded-tl-sm px-4 py-3 text-sm space-y-2">
                  <div className="text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ Правильно: <span className="font-semibold">Ich gehe heute in die Schule.</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Глагол <b>gehen</b> спрягается:<br />
                    ich gehe · du gehst · er geht
                  </div>
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[80%] glass rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm">
                  Wohin gehst du nach der Schule? 🏫
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              <input
                disabled
                placeholder="Schreib auf Deutsch…"
                className="input flex-1 cursor-not-allowed"
              />
              <button className="btn-primary px-3" disabled>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Почему это <span className="neon-text">умнее Duolingo</span>
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Не зубрёжка карточек — настоящие разговоры с AI-преподавателем.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <GlassCard key={f.title} className="hover:-translate-y-1 transition" >
              <div className="w-11 h-11 rounded-xl bg-neon-gradient flex items-center justify-center text-white mb-4 shadow-glow">
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                {f.text}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Levels */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <GlassCard variant="strong" className="text-center py-14">
          <h2 className="text-3xl md:text-4xl font-bold">
            От <span className="neon-text">Hallo</span> до{" "}
            <span className="neon-text">Akademisches Deutsch</span>
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Все уровни CEFR — AI ведёт тебя шаг за шагом.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {LEVELS.map((lvl) => (
              <div
                key={lvl}
                className="px-6 py-3 rounded-2xl bg-neon-gradient text-white font-bold text-lg shadow-glow animate-float"
                style={{ animationDelay: `${LEVELS.indexOf(lvl) * 0.2}s` }}
              >
                {lvl}
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          Готов начать <span className="neon-text">говорить</span>?
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Регистрация занимает 30 секунд. Без карты. Полный доступ к AI.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register" className="btn-primary text-base px-7 py-3">
            Создать аккаунт
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200/50 dark:border-white/5 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <Logo compact />
          <span>© {new Date().getFullYear()} Learning Deutsch — AI German Tutor</span>
        </div>
      </footer>
    </div>
  );
}
