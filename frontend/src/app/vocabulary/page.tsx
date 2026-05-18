"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { VOCAB } from "@/lib/mock-data";
import { useAuth } from "@/lib/store";
import {
  Heart,
  Volume2,
  RotateCcw,
  Check,
  X,
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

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

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Словарь</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Карточки + spaced repetition. Помнишь — XP, забыл — повторим.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-5">
        {/* Flashcard */}
        <GlassCard variant="strong" className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
              <span>
                Карточка {idx + 1} / {cards.length}
              </span>
              <button onClick={() => toggleFav(card.id)} aria-label="Favorite">
                <Heart
                  className={`w-5 h-5 transition ${
                    favorites.includes(card.id)
                      ? "fill-rose-500 text-rose-500"
                      : "text-slate-400"
                  }`}
                />
              </button>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              className="relative h-64 cursor-pointer [perspective:1200px]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={flipped ? "back" : "front"}
                  initial={{ rotateY: -90, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: 90, opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0 glass-strong rounded-2xl flex flex-col items-center justify-center p-6 text-center [backface-visibility:hidden]"
                >
                  {!flipped ? (
                    <>
                      <LevelBadge level={card.level} className="mb-4" />
                      <div className="text-4xl font-bold tracking-tight">
                        {card.article && (
                          <span className="text-slate-400 mr-2">{card.article}</span>
                        )}
                        {card.german}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speak((card.article ? card.article + " " : "") + card.german);
                        }}
                        className="btn-ghost mt-4"
                      >
                        <Volume2 className="w-4 h-4" /> Прослушать
                      </button>
                      <p className="text-xs text-slate-500 mt-4">Нажми для перевода</p>
                    </>
                  ) : (
                    <>
                      <div className="text-3xl font-bold neon-text">{card.translation}</div>
                      <p className="mt-4 text-slate-600 dark:text-slate-300 italic">
                        “{card.example}”
                      </p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                onClick={() => setIdx((i) => (i === 0 ? cards.length - 1 : i - 1))}
                className="btn-ghost px-3"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => review(false)} className="btn-ghost text-rose-500">
                <X className="w-4 h-4" /> Забыл
              </button>
              <button onClick={() => setFlipped((f) => !f)} className="btn-ghost">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button onClick={() => review(true)} className="btn-primary">
                <Check className="w-4 h-4" /> Знаю
              </button>
              <button
                onClick={() => setIdx((i) => (i + 1) % cards.length)}
                className="btn-ghost px-3"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </GlassCard>

        {/* List */}
        <GlassCard className="h-fit">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <h2 className="font-semibold">Мои слова</h2>
          </div>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск слова…"
              className="input pl-10"
            />
          </div>
          <ul className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {filtered.map((c, i) => (
              <li
                key={c.id}
                onClick={() => {
                  setIdx(cards.findIndex((x) => x.id === c.id));
                  setFlipped(false);
                }}
                className="glass p-3 cursor-pointer hover:scale-[1.01] transition flex items-center gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">
                    {c.article && <span className="text-slate-400 mr-1">{c.article}</span>}
                    {c.german}
                  </div>
                  <div className="text-xs text-slate-500 truncate">{c.translation}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <LevelBadge level={c.level} className="text-[9px] px-1.5 py-0.5" />
                  <div className="w-12 h-1 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neon-gradient"
                      style={{ width: `${c.mastery}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>
    </PageShell>
  );
}
