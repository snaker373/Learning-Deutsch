"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "./glass-card";
import { LevelBadge } from "./level-badge";
import { WORDS_OF_DAY } from "@/lib/mock-data";
import { Sparkles, Volume2, Heart, ChevronRight } from "lucide-react";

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
    <GlassCard className="relative overflow-hidden">
      <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-neon-gradient opacity-20 blur-3xl pointer-events-none" />
      <div className="flex items-center justify-between mb-3 relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neon-gradient-pink flex items-center justify-center text-white shadow-glow-pink">
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="font-semibold">Слово дня</h2>
        </div>
        <LevelBadge level={word.level} />
      </div>

      <motion.div
        key={word.german}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="text-3xl font-bold tracking-tight">
          {word.article && (
            <span className="text-slate-400 mr-2">{word.article}</span>
          )}
          <span className="neon-text">{word.german}</span>
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300 mt-1 font-medium">
          {word.translation}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-3 italic">
          “{word.example}”
        </div>
      </motion.div>

      <div className="flex items-center gap-2 mt-4">
        <button onClick={speak} className="btn-ghost flex-1">
          <Volume2 className="w-4 h-4" /> Слушать
        </button>
        <button
          onClick={() => setFavored((f) => !f)}
          className="btn-ghost px-3"
          aria-label="Favorite"
        >
          <Heart
            className={`w-4 h-4 transition ${
              favored ? "fill-rose-500 text-rose-500" : ""
            }`}
          />
        </button>
        <button className="btn-primary px-3" aria-label="Next">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </GlassCard>
  );
}
