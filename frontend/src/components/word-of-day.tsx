"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { LevelBadge } from "./level-badge";
import { WORDS_OF_DAY } from "@/lib/mock-data";
import { Volume2, Heart, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Editorial "Слово дня" — magazine pull-quote treatment.
 * Marigold accent rule, serif word, italic translation, clean actions.
 */
export function WordOfDay() {
  const [favored, setFavored] = useState(false);

  const word = useMemo(() => {
    const day = Math.floor(Date.now() / 86_400_000);
    return WORDS_OF_DAY[day % WORDS_OF_DAY.length];
  }, []);

  const speak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(
      (word.article ? word.article + " " : "") + word.german
    );
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  return (
    <article className="surface !p-5 sm:!p-6 relative overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <span className="label-eyebrow">Слово дня</span>
        <LevelBadge level={word.level} />
      </div>

      <div className="rule-accent mb-4" />

      <motion.div
        key={word.german}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h3 className="font-display text-3xl sm:text-4xl font-semibold leading-[1.05] tracking-tight">
          {word.article && (
            <span
              className={cn(
                "font-normal mr-2 text-[0.65em]",
                word.article === "der" && "text-level-b1",
                word.article === "die" && "text-level-c2",
                word.article === "das" && "text-level-a1"
              )}
            >
              {word.article}
            </span>
          )}
          {word.german}
        </h3>
        <p className="mt-2 text-base text-ink-600 dark:text-ink-200">
          {word.translation}
        </p>
        <p className="mt-3 font-serif italic text-sm text-ink-500 dark:text-ink-300">
          „{word.example}“
        </p>
      </motion.div>

      <div className="flex items-center gap-2 mt-5">
        <button onClick={speak} className="btn-ghost flex-1">
          <Volume2 className="w-4 h-4" /> Слушать
        </button>
        <button
          onClick={() => setFavored((f) => !f)}
          className="btn-ghost !px-3"
          aria-label="Favorite"
        >
          <Heart className={cn("w-4 h-4", favored && "fill-rust text-rust")} />
        </button>
        <button className="btn-primary !px-3" aria-label="Next">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
