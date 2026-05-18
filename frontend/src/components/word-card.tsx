"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Volume2, Heart, ArrowUpRight, RotateCw } from "lucide-react";
import { LevelBadge } from "./level-badge";
import {
  type Word,
  POS_LABELS,
  TOPIC_LABELS,
  levelToPercentile
} from "@/lib/dictionary";
import { cn } from "@/lib/utils";

interface Props {
  word: Word;
  index?: number;
  favored?: boolean;
  onToggleFavorite?: (id: string) => void;
}

/**
 * Editorial flashcard. Click the body to flip; the action row stays clickable.
 * Front = German lemma in serif display. Back = Russian translation
 * with example.
 */
export function WordCard({ word, index = 0, favored, onToggleFavorite }: Props) {
  const [flipped, setFlipped] = useState(false);

  const pos = POS_LABELS[word.pos];
  const topic = word.topic ? TOPIC_LABELS[word.topic] : null;
  const rarity = levelToPercentile(word.level, word.frequency);

  const speak = (e: React.MouseEvent, text?: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const phrase = text ?? (word.article ? word.article + " " : "") + word.lemma;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(phrase);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onToggleFavorite?.(word.id);
  };

  // Articles get a subtle earth tone — der/die/das visually distinct without rainbow chips
  const articleColor =
    word.article === "der"
      ? "text-level-b1"     /* deep blue */
      : word.article === "die"
      ? "text-level-c2"     /* warm rust */
      : word.article === "das"
      ? "text-level-a1"     /* moss green */
      : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.02, 0.25) }}
      className="[perspective:1400px] h-60"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label={`Карточка ${word.lemma}. ${flipped ? "Перевод" : "Нажми, чтобы перевернуть"}.`}
        className="relative w-full h-full cursor-pointer outline-none
                   focus-visible:ring-2 focus-visible:ring-marigold-500
                   rounded-xl [transform-style:preserve-3d]
                   transition-transform duration-500"
        style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        {/* ============== FRONT ============== */}
        <article
          className="absolute inset-0 [backface-visibility:hidden] flex flex-col
                     bg-paper-50 dark:bg-ink-800
                     border border-ink-900/10 dark:border-white/10
                     rounded-xl p-4 shadow-soft dark:shadow-crisp-dark
                     hover:shadow-lift hover:-translate-y-0.5 transition"
          aria-hidden={flipped}
        >
          <header className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <LevelBadge level={word.level} />
              <span className="text-[10px] uppercase tracking-widest font-semibold text-ink-400 dark:text-ink-300">
                {pos.label}
              </span>
            </div>
            {onToggleFavorite && (
              <button
                onClick={handleFavorite}
                className="text-ink-400 hover:text-rust transition shrink-0"
                aria-label="В избранное"
              >
                <Heart className={cn("w-4 h-4", favored && "fill-rust text-rust")} />
              </button>
            )}
          </header>

          <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
            <h3 className="font-display text-3xl sm:text-4xl font-semibold leading-tight tracking-tight break-words text-ink-900 dark:text-paper-50">
              {word.article && (
                <span className={cn("font-normal mr-2 text-[0.7em]", articleColor)}>
                  {word.article}
                </span>
              )}
              {word.lemma}
            </h3>
            <button
              onClick={(e) => speak(e)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-300 hover:text-marigold-500 transition"
              aria-label="Listen"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Прослушать
            </button>
          </div>

          <footer className="flex items-center justify-between pt-3 border-t border-ink-900/10 dark:border-white/8">
            {topic ? (
              <span className="chip">
                <span aria-hidden>{topic.emoji}</span>
                <span>{topic.label}</span>
              </span>
            ) : (
              <span />
            )}
            <span className="text-[10px] uppercase tracking-widest text-ink-400 inline-flex items-center gap-1">
              <RotateCw className="w-3 h-3" /> переверни
            </span>
          </footer>
        </article>

        {/* ============== BACK ============== */}
        <article
          className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]
                     flex flex-col rounded-xl p-4
                     bg-paper-100 dark:bg-ink-700
                     border border-marigold-500/30
                     shadow-lift"
          aria-hidden={!flipped}
        >
          <header className="flex items-center justify-between gap-2">
            <span className="label-eyebrow">Перевод</span>
            <Link
              href={`/dictionary/${word.id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-ink-400 hover:text-marigold-500 transition"
              aria-label="Подробнее"
              title="Подробнее"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </header>

          <div className="flex-1 flex flex-col justify-center text-center">
            <p className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-marigold-700 dark:text-marigold-300 break-words">
              {word.translation}
            </p>

            {(word.plural || word.forms) && (
              <p className="mt-2 text-[11px] font-mono text-ink-500 dark:text-ink-300 italic line-clamp-2 px-2">
                {word.plural && `мн.: die ${word.plural}`}
                {word.forms}
              </p>
            )}

            <div className="mt-3 px-2">
              <p className="font-serif text-sm text-ink-700 dark:text-paper-100 leading-snug line-clamp-2">
                „{word.example}“
              </p>
              {word.exampleRu && (
                <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-300 italic line-clamp-2">
                  {word.exampleRu}
                </p>
              )}
            </div>
          </div>

          <footer className="flex items-center justify-between pt-2 border-t border-ink-900/10 dark:border-white/8">
            <button
              onClick={(e) => speak(e, word.example)}
              className="text-ink-400 hover:text-marigold-500 transition"
              aria-label="Прослушать пример"
              title="Прослушать пример"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-widest text-ink-400">freq</span>
              <div className="w-12 h-[2px] bg-ink-900/10 dark:bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-marigold-500 transition-all"
                  style={{ width: `${100 - rarity}%` }}
                />
              </div>
            </div>
          </footer>
        </article>
      </div>
    </motion.div>
  );
}
