"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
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
  Plus,
  Minus,
  Globe,
  Users,
  CheckCircle2
} from "lucide-react";

const FEATURES = [
  {
    n: "01",
    icon: MessageSquare,
    title: "AI-собеседник",
    text:
      "Живой чат на немецком. AI исправляет ошибки и объясняет грамматику в реальном времени, как опытный преподаватель."
  },
  {
    n: "02",
    icon: Brain,
    title: "Адаптивное обучение",
    text:
      "Платформа определяет твой уровень и подстраивает упражнения под слабые места. Никакой воды и одинаковых уроков для всех."
  },
  {
    n: "03",
    icon: Mic,
    title: "Голосовой режим",
    text:
      "Говори с AI вслух, получай оценку произношения, слушай ответы. Самый быстрый способ начать говорить без страха."
  },
  {
    n: "04",
    icon: BookOpen,
    title: "Уроки A1–C1",
    text:
      "Структурированный курс: грамматика, словарь, тесты, реальные сценарии. Всё проверяется AI и адаптируется под уровень."
  },
  {
    n: "05",
    icon: Sparkles,
    title: "Сценарии",
    text:
      "Магазин, врач, собеседование, аренда квартиры, знакомства. Учись тому, что действительно понадобится в Германии."
  },
  {
    n: "06",
    icon: Trophy,
    title: "Геймификация",
    text:
      "XP, ежедневный streak, бейджи, лидерборд, daily challenges. Простые механики, которые держат мотивацию."
  }
];

const HOW_IT_WORKS = [
  { n: "01", title: "Регистрация", text: "30 секунд, без карты, без рекламы." },
  { n: "02", title: "Тест уровня", text: "10 вопросов с каскадом A1→C1 — без перескоков." },
  { n: "03", title: "Диалог с AI", text: "Реальные сценарии, исправления, объяснения." },
  { n: "04", title: "Прогресс", text: "Streak, XP, лидерборд держат мотивацию." }
];

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function HomePage() {
  return (
    <div className="min-h-screen text-ink-900 dark:text-paper-50">
      {/* ============== Header ============== */}
      <header className="sticky top-0 z-30 backdrop-blur-md bg-paper-50/80 dark:bg-ink-900/80 border-b border-ink-900/10 dark:border-white/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex items-center gap-6 text-[13px]">
            <a href="#features" className="nav-link">Возможности</a>
            <a href="#how" className="nav-link">Как это работает</a>
            <a href="#testimonials" className="nav-link">Отзывы</a>
            <a href="#faq" className="nav-link">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="btn-ghost text-sm hidden sm:inline-flex">Войти</Link>
            <Link href="/register" className="btn-primary text-sm">
              Начать <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ============== Hero ============== */}
      <section className="relative">
        {/* subtle marigold fade at bottom */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-marigold-fade pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="grid lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="label-eyebrow inline-flex items-center gap-2"
              >
                <span className="w-6 h-[2px] rounded-full bg-marigold-500" />
                Powered by GPT
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-5 font-display font-semibold tracking-tight
                           text-[44px] sm:text-[64px] md:text-[80px] leading-[0.95]"
              >
                Учи немецкий
                <br />
                через{" "}
                <span className="italic text-marigold-500">
                  <Typewriter
                    words={["диалоги", "истории", "сценарии", "разговор"]}
                  />
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mt-6 max-w-xl text-base sm:text-lg text-ink-600 dark:text-ink-200 leading-relaxed"
              >
                Личный AI-преподаватель, который говорит, исправляет, объясняет
                и запоминает твои ошибки. Уровни A1–C1 — от первого{" "}
                <em>Hallo</em> до академического немецкого.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Link href="/register" className="btn-primary text-base !px-5 !py-3">
                  Начать бесплатно <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/onboarding" className="btn-ghost text-base !px-5 !py-3">
                  Тест уровня
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-ink-500 dark:text-ink-300"
              >
                {[
                  "Без рекламы",
                  "Все уровни A1–C1",
                  "8+ сценариев",
                  "Голос + текст"
                ].map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-marigold-500" />
                    {t}
                  </span>
                ))}
              </motion.div>
            </div>

            {/* Hero side: editorial chat preview */}
            <motion.aside
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="lg:col-span-5"
            >
              <div className="surface !p-5 sm:!p-6 relative">
                <div className="flex items-center justify-between mb-4">
                  <span className="label-eyebrow">AI Chat · B1</span>
                  <LevelBadge level="B1" />
                </div>
                <div className="rule-accent mb-4" />

                <div className="space-y-3">
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-marigold-500 text-white rounded-md rounded-tr-sm px-3.5 py-2 text-sm font-medium">
                      Ich gehen heute in Schule.
                    </div>
                  </div>

                  <div className="flex justify-start">
                    <div className="max-w-[90%] bg-paper-100 dark:bg-ink-700 rounded-md rounded-tl-sm px-3.5 py-3 text-sm border-l-2 border-moss">
                      <div className="text-[10px] uppercase tracking-widest font-semibold text-moss mb-1">
                        Правильно
                      </div>
                      <div className="font-serif text-ink-900 dark:text-paper-50">
                        Ich gehe heute in die Schule.
                      </div>
                      <div className="mt-2 text-xs text-ink-500 dark:text-ink-300 leading-relaxed">
                        gehen — спрягается:{" "}
                        <span className="font-mono">ich gehe · du gehst · er geht</span>.
                        После <em>in</em> при движении — Akkusativ.
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start">
                    <div className="max-w-[80%] bg-paper-100 dark:bg-ink-700 rounded-md rounded-tl-sm px-3.5 py-2 text-sm">
                      Wohin gehst du nach der Schule? 🏫
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 pt-4 border-t border-ink-900/10 dark:border-white/8">
                  <input
                    disabled
                    placeholder="Schreib auf Deutsch…"
                    className="input flex-1 cursor-not-allowed"
                  />
                  <button className="btn-primary !px-3 !py-2.5" disabled>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        </div>
      </section>

      {/* ============== Stats strip ============== */}
      <section className="border-y border-ink-900/10 dark:border-white/8 bg-paper-100/60 dark:bg-ink-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4">
          {[
            { icon: Users,         label: "Активных учеников", to: STATS.activeLearners, suffix: "+" },
            { icon: MessageSquare, label: "Сообщений с AI",    to: STATS.aiMessages,     suffix: "+" },
            { icon: BookOpen,      label: "Слов выучено",      to: STATS.wordsLearned,   suffix: "+" },
            { icon: Globe,         label: "Стран",             to: STATS.countries,      suffix: "" }
          ].map(({ icon: Icon, label, to, suffix }) => (
            <div key={label} className="flex flex-col">
              <Icon className="w-4 h-4 text-marigold-500 mb-2" />
              <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
                <Counter to={to} suffix={suffix} />
              </div>
              <div className="mt-1 text-[12px] uppercase tracking-widest text-ink-400 font-semibold">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============== Features ============== */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid lg:grid-cols-12 gap-10 mb-12">
          <div className="lg:col-span-5">
            <span className="label-eyebrow">Возможности</span>
            <h2 className="mt-3 font-display font-semibold text-4xl md:text-5xl tracking-tight leading-[1.05]">
              Не зубрёжка карточек —{" "}
              <span className="italic text-marigold-500">настоящий разговор</span>.
            </h2>
          </div>
          <p className="lg:col-span-6 lg:col-start-7 text-ink-600 dark:text-ink-200 text-lg leading-relaxed self-end">
            Шесть инструментов, которые работают вместе: AI-чат, уроки, словарь,
            аудирование, голосовая практика и геймификация. Всё подстраивается
            под твой уровень и слабые места.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 border-t border-l border-ink-900/10 dark:border-white/8">
          {FEATURES.map((f) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4 }}
              className="border-b border-r border-ink-900/10 dark:border-white/8 p-6 sm:p-8 group hover:bg-paper-100/60 dark:hover:bg-ink-800/60 transition"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-[11px] tracking-widest text-marigold-500 font-semibold">
                  {f.n}
                </span>
                <f.icon className="w-4 h-4 text-ink-400 group-hover:text-marigold-500 transition" />
              </div>
              <h3 className="font-display font-semibold text-2xl tracking-tight">
                {f.title}
              </h3>
              <p className="mt-3 text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
                {f.text}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ============== How it works ============== */}
      <section
        id="how"
        className="border-y border-ink-900/10 dark:border-white/8 bg-paper-100/60 dark:bg-ink-800/60"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="label-eyebrow">Как это работает</span>
            <h2 className="mt-3 font-display font-semibold text-4xl md:text-5xl tracking-tight">
              Четыре шага к{" "}
              <span className="italic text-marigold-500">первому диалогу</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="relative"
              >
                <div className="font-display font-semibold text-6xl text-marigold-500/30 leading-none">
                  {s.n}
                </div>
                <h3 className="mt-3 font-display text-xl font-semibold">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
                  {s.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============== Testimonials ============== */}
      <section id="testimonials" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="mb-12">
          <span className="label-eyebrow">Отзывы</span>
          <h2 className="mt-3 font-display font-semibold text-4xl md:text-5xl tracking-tight">
            Что говорят <span className="italic text-marigold-500">ученики</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="surface !p-6 sm:!p-8 relative"
            >
              <span
                aria-hidden
                className="absolute top-4 right-4 font-display text-6xl text-marigold-500/20 leading-none select-none"
              >
                ”
              </span>
              <blockquote className="font-serif text-lg sm:text-xl leading-relaxed text-ink-800 dark:text-paper-100">
                {t.text}
              </blockquote>
              <figcaption className="mt-6 pt-5 border-t border-ink-900/10 dark:border-white/8 flex items-center gap-3">
                <Avatar name={t.name} size="md" />
                <div>
                  <div className="font-display font-semibold">
                    {t.name} <span className="ml-1">{t.emoji}</span>
                  </div>
                  <LevelBadge level={t.level} className="mt-1" />
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* ============== Levels ============== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="surface !p-10 sm:!p-16 text-center">
          <span className="label-eyebrow">CEFR · A1–C2</span>
          <h2 className="mt-3 font-display font-semibold text-4xl md:text-5xl tracking-tight max-w-3xl mx-auto leading-[1.05]">
            От{" "}
            <span className="italic text-marigold-500">Hallo</span> до{" "}
            <span className="italic text-marigold-500">akademisches Deutsch</span>
          </h2>
          <p className="mt-4 text-ink-600 dark:text-ink-200 max-w-xl mx-auto">
            Все уровни Common European Framework. AI ведёт тебя шаг за шагом,
            без скачков и провалов.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {LEVELS.map((lvl) => (
              <div
                key={lvl}
                className="px-5 py-2.5 rounded-md border border-ink-900/10 dark:border-white/10
                           bg-paper-50 dark:bg-ink-700
                           font-display font-bold text-lg"
              >
                {lvl}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============== FAQ ============== */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-10">
          <span className="label-eyebrow">FAQ</span>
          <h2 className="mt-3 font-display font-semibold text-4xl md:text-5xl tracking-tight">
            Частые <span className="italic text-marigold-500">вопросы</span>
          </h2>
        </div>
        <div className="border-t border-ink-900/10 dark:border-white/8">
          {FAQ.map((item, i) => (
            <FaqItem key={i} q={item.q} a={item.a} />
          ))}
        </div>
      </section>

      {/* ============== CTA ============== */}
      <section className="border-y border-ink-900/10 dark:border-white/8 bg-marigold-500 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h2 className="font-display font-semibold text-4xl md:text-6xl tracking-tight leading-[1.05]">
            Готов начать <span className="italic">говорить</span>?
          </h2>
          <p className="mt-5 text-lg text-white/85 max-w-xl mx-auto">
            Регистрация занимает 30 секунд. Без карты. Полный доступ к AI.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md
                         bg-ink-900 text-white font-semibold text-base
                         hover:bg-ink-800 transition"
            >
              Создать аккаунт <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md
                         border border-white/40 text-white font-semibold text-base
                         hover:bg-white/10 transition"
            >
              Тест уровня
            </Link>
          </div>
        </div>
      </section>

      {/* ============== Footer ============== */}
      <footer className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-ink-500 dark:text-ink-300">
          <Logo compact />
          <span>© {new Date().getFullYear()} Learning Deutsch · AI German Tutor</span>
        </div>
      </footer>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-ink-900/10 dark:border-white/8">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-6 py-5 text-left group"
      >
        <span className="font-display text-lg sm:text-xl font-medium group-hover:text-marigold-500 transition">
          {q}
        </span>
        <span className="shrink-0 w-7 h-7 rounded-full border border-ink-900/15 dark:border-white/15 flex items-center justify-center text-ink-500 group-hover:border-marigold-500 group-hover:text-marigold-500 transition">
          {open ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </span>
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
            <p className="pb-5 pr-12 text-ink-600 dark:text-ink-200 leading-relaxed">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
