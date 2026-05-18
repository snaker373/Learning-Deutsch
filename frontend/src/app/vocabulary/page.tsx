"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { VOCAB } from "@/lib/mock-data";
import { useAuth } from "@/lib/store";
import {
  Heart,
  Volume2,
  RotateCw,
  Check,
  X,
  Search,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function VocabularyPage() {
  const addXp = useAuth((s) => s.addXp);
  const [cards] = useState(VOCAB);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const card = cards[idx];

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const review = (known: boolean) => {
    if (known) addXp(2);
    setFlipped(false);
    setIdx((i) => (i + 1) % cards.length);
  };

  const toggleFav = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const filtered = cards.filter(
    (c) =>
      c.german.toLowerCase().includes(search.toLowerCase()) ||
      c.translation.toLowerCase().includes(search.toLowerCase())
  );

  const articleColor =
    card.article === "der" ? "text-level-b1"
    : card.article === "die" ? "text-level-c2"
    : card.article === "das" ? "text-level-a1"
    : "";

  return (
    <PageShell>
      {/* ========== Header ========== */}
      <header className="mb-10 pb-8 border-b border-ink-900/10 dark:border-white/8">
        <span className="label-eyebrow">Karteikarten · SRS</span>
        <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-[0.95]">
          Карточки
        </h1>
        <p className="mt-3 text-ink-600 dark:text-ink-200 max-w-xl">
          Помнишь — получаешь XP, забыл — повторим через интервал. Простой и
          честный spaced repetition.
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        {/* ========== Flashcard column ========== */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono text-xs text-ink-500 dark:text-ink-300 tabular-nums">
                Карточка {idx + 1} <span className="text-ink-300">/</span> {cards.length}
              </span>
              <button onClick={() => toggleFav(card.id)} aria-label="Favorite">
                <Heart
                  className={cn(
                    "w-5 h-5 transition",
                    favorites.includes(card.id)
                      ? "fill-rust text-rust"
                      : "text-ink-400 hover:text-rust"
                  )}
                />
              </button>
            </div>

            {/* Card */}
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="relative h-72 sm:h-80 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-marigold-500 rounded-xl [perspective:1400px]"
            >
              <div
                className="relative w-full h-full [transform-style:preserve-3d] transition-transform duration-500"
                style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
              >
                {/* Front */}
                <div
                  className="absolute inset-0 [backface-visibility:hidden]
                             bg-paper-50 dark:bg-ink-800
                             border border-ink-900/10 dark:border-white/10
                             rounded-xl p-6 shadow-soft dark:shadow-crisp-dark
                             flex flex-col items-center justify-center text-center"
                  aria-hidden={flipped}
                >
                  <LevelBadge level={card.level} className="mb-5" />
                  <div className="font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-tight break-words">
                    {card.article && (
                      <span className={cn("font-normal mr-2 text-[0.65em]", articleColor)}>
                        {card.article}
                      </span>
                    )}
                    {card.german}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speak((card.article ? card.article + " " : "") + card.german);
                    }}
                    className="mt-6 btn-ghost"
                  >
                    <Volume2 className="w-4 h-4" /> Прослушать
                  </button>
                  <p className="mt-5 text-[11px] uppercase tracking-widest text-ink-400 font-semibold">
                    Нажми для перевода
                  </p>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]
                             bg-paper-100 dark:bg-ink-700
                             border border-marigold-500/30
                             rounded-xl p-6 shadow-lift
                             flex flex-col items-center justify-center text-center"
                  aria-hidden={!flipped}
                >
                  <span className="label-eyebrow mb-5">Перевод</span>
                  <p className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-marigold-700 dark:text-marigold-300">
                    {card.translation}
                  </p>
                  <p className="mt-5 font-serif italic text-sm text-ink-600 dark:text-ink-200 max-w-sm">
                    „{card.example}“
                  </p>
                </div>
              </div>
            </div>

            {/* Action row */}
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setIdx((i) => (i === 0 ? cards.length - 1 : i - 1))}
                className="btn-ghost !px-3"
                aria-label="Prev"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => review(false)}
                className="btn-ghost"
                style={{ color: "var(--rust)" }}
              >
                <X className="w-4 h-4 text-rust" />
                <span className="text-rust">Забыл</span>
              </button>
              <button
                onClick={() => setFlipped((f) => !f)}
                className="btn-ghost !px-3"
                aria-label="Flip"
              >
                <RotateCw className="w-4 h-4" />
              </button>
              <button onClick={() => review(true)} className="btn-primary">
                <Check className="w-4 h-4" /> Знаю
              </button>
              <button
                onClick={() => setIdx((i) => (i + 1) % cards.length)}
                className="btn-ghost !px-3"
                aria-label="Next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* ========== Word list ========== */}
        <aside className="surface !p-5 self-start">
          <span className="label-eyebrow">Мои слова</span>
          <div className="rule-accent my-3" />

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск слова…"
              className="input pl-10 !py-2"
            />
          </div>

          <ul className="space-y-1 max-h-[420px] overflow-y-auto -mx-1 px-1">
            <AnimatePresence>
              {filtered.map((c) => (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => {
                    setIdx(cards.findIndex((x) => x.id === c.id));
                    setFlipped(false);
                  }}
                  className={cn(
                    "p-2.5 rounded-md cursor-pointer flex items-center gap-3 transition border",
                    card.id === c.id
                      ? "border-marigold-500/40 bg-marigold-500/8"
                      : "border-transparent hover:bg-paper-100 dark:hover:bg-ink-700"
                  )}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-display font-semibold truncate">
                      {c.article && (
                        <span className="text-ink-400 mr-1 text-sm font-normal">
                          {c.article}
                        </span>
                      )}
                      {c.german}
                    </div>
                    <div className="text-xs text-ink-500 dark:text-ink-300 truncate">
                      {c.translation}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <LevelBadge level={c.level} />
                    <div className="w-12 h-[2px] bg-ink-900/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-marigold-500"
                        style={{ width: `${c.mastery}%` }}
                      />
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </aside>
      </div>
    </PageShell>
  );
}
