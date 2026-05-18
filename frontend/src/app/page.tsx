"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { GlassCard } from "@/components/glass-card";
import { Typewriter } from "@/components/typewriter";
import { Counter } from "@/components/counter";
import { Avatar } from "@/components/avatar";
import { LevelBadge } from "@/components/level-badge";
import { STATS, TESTIMONIALS, FAQ } from "@/lib/mock-data";
import {
  Sparkles,
  MessageSquare,
  Mic,
  BookOpen,
  Trophy,
  Brain,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe,
  Zap,
  Headphones,
  Users
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageSquare,
    title: "AI-собеседник",
    text: "Живой чат на немецком — AI исправляет ошибки и объясняет грамматику в реальном времени.",
    accent: "from-brand-500 to-accent-purple"
  },
  {
    icon: Brain,
    title: "Адаптивное обучение",
    text: "AI определяет твой уровень и подбирает упражнения под твои слабые места.",
    accent: "from-accent-purple to-accent-pink"
  },
  {
    icon: Mic,
    title: "Speaking Mode",
    text: "Голосовой режим: говори с AI, получай оценку произношения и слушай ответы.",
    accent: "from-accent-pink to-rose-500"
  },
  {
    icon: BookOpen,
    title: "Уроки A1–C1",
    text: "Структурированный курс: грамматика, словарь, тесты и сценарии.",
    accent: "from-rose-500 to-amber-500"
  },
  {
    icon: Trophy,
    title: "Геймификация",
    text: "XP, стрики, бейджи, лидерборд и ежедневные челленджи держат мотивацию.",
    accent: "from-amber-500 to-emerald-500"
  },
  {
    icon: Sparkles,
    title: "Реальные сценарии",
    text: "Магазин, врач, собеседование, аренда квартиры — учись тому, что пригодится.",
    accent: "from-emerald-500 to-accent-neon"
  }
];

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

const HOW_IT_WORKS = [
  { step: "01", title: "Зарегистрируйся", text: "30 секунд. Без карты, без рекламы." },
  { step: "02", title: "Пройди тест уровня", text: "AI определит твой CEFR от A1 до C1." },
  { step: "03", title: "Учись через диалог", text: "Реальные сценарии, исправления, AI-преподаватель." },
  { step: "04", title: "Прогрессируй", text: "XP, стрики, лидерборд — всё для мотивации." }
];

export default function HomePage() {
  return (
    <div className="min-h-screen relative">
      {/* Header */}
      <header className="sticky top-0 z-30 px-4 sm:px-6 py-4 backdrop-blur-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/login" className="btn-ghost text-sm hidden sm:inline-flex">
              Войти
            </Link>
            <Link href="/register" className="btn-primary text-sm">
              Начать <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-24 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="chip mb-5 animate-pulse-glow">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Powered by GPT-4
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight">
              Учи немецкий
              <br />
              через{" "}
              <Typewriter
                className="neon-text"
                words={[
                  "живые диалоги",
                  "AI-исправления",
                  "реальные сценарии",
                  "голосовое общение"
                ]}
              />
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl">
              Личный AI-преподаватель, который говорит, исправляет, объясняет и
              запоминает твои ошибки. Уровни A1–C1 — от первого <i>Hallo</i> до
              академического немецкого.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/register" className="btn-primary text-base px-6 py-3">
                Начать бесплатно
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/onboarding" className="btn-ghost text-base px-6 py-3">
                <Zap className="w-4 h-4" /> Тест уровня
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-8 text-sm text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Без рекламы
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Все уровни A1–C1
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 8+ сценариев
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Голос + текст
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
              <LevelBadge level="B1" className="ml-auto" />
            </div>

            <div className="space-y-3">
              <div className="flex justify-end">
                <div className="max-w-[80%] bg-neon-gradient text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm">
                  Ich gehen heute in Schule.
                </div>
              </div>
              <div className="flex justify-start">
                <div className="max-w-[85%] glass rounded-2xl rounded-tl-sm px-4 py-3 text-sm space-y-2 ring-1 ring-emerald-500/30">
                  <div className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Правильно: <span className="font-semibold">Ich gehe heute in die Schule.</span>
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

      {/* Stats */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <GlassCard variant="strong" className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
          {[
            { icon: Users, label: "Активных учеников", to: STATS.activeLearners, suffix: "+" },
            { icon: MessageSquare, label: "Сообщений с AI", to: STATS.aiMessages, suffix: "+" },
            { icon: BookOpen, label: "Слов выучено", to: STATS.wordsLearned, suffix: "+" },
            { icon: Globe, label: "Стран", to: STATS.countries, suffix: "" }
          ].map(({ icon: Icon, label, to, suffix }) => (
            <div key={label} className="text-center">
              <Icon className="w-5 h-5 mx-auto text-brand-500" />
              <div className="text-2xl sm:text-3xl font-bold mt-2 neon-text">
                <Counter to={to} suffix={suffix} />
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{label}</div>
            </div>
          ))}
        </GlassCard>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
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
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <GlassCard className="hover:-translate-y-1 transition h-full">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center text-white mb-4 shadow-glow`}
                >
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {f.text}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Как это <span className="neon-text">работает</span>
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Четыре шага — и ты говоришь по-немецки.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <GlassCard className="h-full">
                <div className="text-4xl font-bold neon-text">{s.step}</div>
                <h3 className="font-semibold text-lg mt-2">{s.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{s.text}</p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Что говорят <span className="neon-text">ученики</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <GlassCard className="h-full flex flex-col">
                <p className="text-sm leading-relaxed flex-1">“{t.text}”</p>
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-200/50 dark:border-white/5">
                  <Avatar name={t.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm flex items-center gap-1.5">
                      {t.name} <span>{t.emoji}</span>
                    </div>
                    <LevelBadge level={t.level} className="text-[10px] px-1.5 py-0.5 mt-0.5" />
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Levels */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <GlassCard variant="strong" className="text-center py-14 relative overflow-hidden">
          <div className="absolute inset-0 bg-neon-gradient opacity-10 pointer-events-none" />
          <h2 className="text-3xl md:text-4xl font-bold relative">
            От <span className="neon-text">Hallo</span> до{" "}
            <span className="neon-text">Akademisches Deutsch</span>
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 relative">
            Все уровни CEFR — AI ведёт тебя шаг за шагом.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 relative">
            {LEVELS.map((lvl, i) => (
              <div
                key={lvl}
                className="px-6 py-3 rounded-2xl bg-neon-gradient text-white font-bold text-lg shadow-glow animate-float"
                style={{ animationDelay: `${i * 0.2}s` }}
              >
                {lvl}
              </div>
            ))}
          </div>
        </GlassCard>
      </section>

      {/* FAQ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Частые <span className="neon-text">вопросы</span>
          </h2>
        </div>
        <div className="space-y-3">
          {FAQ.map((item, i) => (
            <FaqItem key={i} q={item.q} a={item.a} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          Готов начать <span className="neon-text">говорить</span>?
        </h2>
        <p className="mt-4 text-slate-600 dark:text-slate-300">
          Регистрация занимает 30 секунд. Без карты. Полный доступ к AI.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="btn-primary text-base px-7 py-3">
            Создать аккаунт
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/onboarding" className="btn-ghost text-base px-7 py-3">
            <Headphones className="w-4 h-4" /> Сначала тест уровня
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

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <GlassCard className="!p-0 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="font-semibold">{q}</span>
        <ChevronDown
          className={`w-5 h-5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
