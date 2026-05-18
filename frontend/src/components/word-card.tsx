"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Volume2, Heart } from "lucide-react";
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

export function WordCard({ word, index = 0, favored, onToggleFavorite }: Props) {
  const pos = POS_LABELS[word.pos];
  const topic = word.topic ? TOPIC_LABELS[word.topic] : null;
  const rarity = levelToPercentile(word.level, word.frequency);

  const speak = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const text = (word.article ? word.article + " " : "") + word.lemma;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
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
    >
      <Link
        href={`/dictionary/${word.id}`}
        className="block glass !p-4 hover:-translate-y-1 transition group h-full relative overflow-hidden"
      >
        {/* Header: level + favorite */}
        <div className="flex items-start justify-between mb-2 gap-2">
          <div className="flex items-center gap-1.5">
            <LevelBadge level={word.level} className="text-[10px] px-1.5 py-0.5" />
            <span className="chip !py-0 !px-2 text-[10px]">
              <span>{pos.emoji}</span>
              <span className="hidden sm:inline">{pos.label}</span>
            </span>
          </div>
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(word.id);
              }}
              className="text-slate-400 hover:text-rose-500 transition shrink-0"
              aria-label="Favorite"
            >
              <Heart
                className={cn("w-4 h-4 transition", favored && "fill-rose-500 text-rose-500")}
              />
            </button>
          )}
        </div>

        {/* Lemma + speak */}
        <div className="flex items-baseline gap-2">
          <h3 className="text-xl font-bold tracking-tight truncate">
            {word.article && (
              <span className={cn("font-medium mr-1", articleColor)}>
                {word.article}
              </span>
            )}
            <span className="group-hover:neon-text transition">{word.lemma}</span>
          </h3>
          <button
            onClick={speak}
            className="ml-auto text-slate-400 hover:text-brand-500 transition shrink-0"
            aria-label="Listen"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Translation */}
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
          {word.translation}
        </p>

        {/* Plural / forms */}
        {(word.plural || word.forms) && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 italic line-clamp-1">
            {word.plural && `мн.: ${word.plural}`}
            {word.forms}
          </p>
        )}

        {/* Footer: topic + rarity */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-200/50 dark:border-white/5">
          {topic && (
            <span className="chip !py-0 !px-2 text-[10px]">
              <span>{topic.emoji}</span>
              <span>{topic.label}</span>
            </span>
          )}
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
      </Link>
    </motion.div>
  );
}
