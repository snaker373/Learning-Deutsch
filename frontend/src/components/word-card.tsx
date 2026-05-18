"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Volume2, Heart, Info, RotateCw, Languages } from "lucide-react";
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
 * 3D flippable word card.
 * - Front: German lemma + article + listen button
 * - Back: Russian translation + example with translation + plural/forms
 *
 * Click anywhere on the card body to flip. Action buttons (speak/favorite/
 * details) use stopPropagation so they don't trigger the flip.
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

  const articleColor =
    word.article === "der"
      ? "text-sky-500"
      : word.article === "die"
      ? "text-rose-500"
      : word.article === "das"
      ? "text-emerald-500"
      : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.02, 0.3) }}
      className="[perspective:1200px] h-56"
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
        className="relative w-full h-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-2xl [transform-style:preserve-3d] transition-transform duration-500 hover:scale-[1.02]"
        style={{
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)"
        }}
      >
        {/* ======= FRONT (German) ======= */}
        <div
          className="glass !p-4 absolute inset-0 flex flex-col [backface-visibility:hidden]"
          aria-hidden={flipped}
        >
          {/* Header chips */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <LevelBadge level={word.level} className="text-[10px] px-1.5 py-0.5" />
              <span className="chip !py-0 !px-2 text-[10px]">
                <span>{pos.emoji}</span>
                <span className="hidden sm:inline">{pos.label}</span>
              </span>
            </div>
            {onToggleFavorite && (
              <button
                onClick={handleFavorite}
                className="text-slate-400 hover:text-rose-500 transition shrink-0"
                aria-label="Favorite"
              >
                <Heart
                  className={cn(
                    "w-4 h-4 transition",
                    favored && "fill-rose-500 text-rose-500"
                  )}
                />
              </button>
            )}
          </div>

          {/* Centered lemma */}
          <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight break-words">
              {word.article && (
                <span className={cn("font-medium mr-1.5 text-xl sm:text-2xl", articleColor)}>
                  {word.article}
                </span>
              )}
              <span>{word.lemma}</span>
            </h3>
            <button
              onClick={(e) => speak(e)}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-500 transition"
              aria-label="Listen"
            >
              <Volume2 className="w-3.5 h-3.5" />
              Прослушать
            </button>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 pt-3 border-t border-slate-200/50 dark:border-white/5">
            {topic && (
              <span className="chip !py-0 !px-2 text-[10px]">
                <span>{topic.emoji}</span>
                <span>{topic.label}</span>
              </span>
            )}
            <span className="ml-auto text-[10px] text-slate-400 flex items-center gap-1">
              <RotateCw className="w-3 h-3" /> переверни
            </span>
          </div>
        </div>

        {/* ======= BACK (Russian translation) ======= */}
        <div
          className="glass-strong !p-4 absolute inset-0 flex flex-col bg-neon-gradient/5 [backface-visibility:hidden] [transform:rotateY(180deg)] ring-1 ring-brand-500/20"
          aria-hidden={!flipped}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-brand-500" />
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                Перевод
              </span>
            </div>
            <Link
              href={`/dictionary/${word.id}`}
              onClick={(e) => e.stopPropagation()}
              className="text-slate-400 hover:text-brand-500 transition"
              aria-label="More details"
              title="Подробнее"
            >
              <Info className="w-4 h-4" />
            </Link>
          </div>

          {/* Translation */}
          <div className="flex-1 flex flex-col justify-center text-center">
            <p className="text-xl sm:text-2xl font-bold neon-text leading-tight break-words">
              {word.translation}
            </p>
            {/* Plural / verb forms */}
            {(word.plural || word.forms) && (
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono italic line-clamp-2 px-2">
                {word.plural && `мн.: die ${word.plural}`}
                {word.forms}
              </p>
            )}
            {/* Example */}
            <div className="mt-3 px-2">
              <p className="text-xs text-slate-700 dark:text-slate-200 font-medium leading-snug line-clamp-2">
                „{word.example}“
              </p>
              {word.exampleRu && (
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 italic line-clamp-2">
                  {word.exampleRu}
                </p>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-white/5">
            <button
              onClick={(e) => speak(e, word.example)}
              className="text-slate-400 hover:text-brand-500 transition"
              aria-label="Speak example"
              title="Прослушать пример"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400">freq</span>
              <div className="w-12 h-1 bg-slate-200/60 dark:bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-neon-gradient transition-all"
                  style={{ width: `${100 - rarity}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
