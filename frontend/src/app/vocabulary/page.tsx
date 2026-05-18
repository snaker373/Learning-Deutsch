"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { VOCAB } from "@/lib/mock-data";
import { useAuth, type Level } from "@/lib/store";
import {
  Heart,
  Volume2,
  RotateCw,
  Check,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Filter
} from "lucide-react";
import { cn } from "@/lib/utils";

const LEVEL_FILTERS: (Level | "ALL")[] = ["ALL", "A1", "A2", "B1", "B2", "C1", "C2"];

const STORAGE_KEY = "ld_vocab_favorites_v2";

export default function VocabularyPage() {
  const addXp = useAuth((s) => s.addXp);

  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<Level | "ALL">("ALL");
  const [showFavOnly, setShowFavOnly] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [seen, setSeen] = useState<Record<string, "known" | "forgot">>({});
  const [flipped, setFlipped] = useState(false);

  // Restore favorites on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setFavorites(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      /* quota / private mode */
    }
  }, [favorites]);

  /** All cards visible after filter+search. */
  const visible = useMemo(() => {
    return VOCAB.filter((c) => {
      if (levelFilter !== "ALL" && c.level !== levelFilter) return false;
      if (showFavOnly && !favorites.includes(c.id)) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase().trim();
      return (
        c.german.toLowerCase().includes(q) ||
        c.translation.toLowerCase().includes(q)
      );
    });
  }, [levelFilter, showFavOnly, search, favorites]);

  /** Index *into the visible list*. */
  const [idx, setIdx] = useState(0);

  // Whenever the visible list shrinks, clamp idx
  useEffect(() => {
    if (idx >= visible.length) {
      setIdx(0);
      setFlipped(false);
    }
  }, [visible.length, idx]);

  const card = visible[idx] ?? null;

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const review = (known: boolean) => {
    if (!card) return;
    if (known) addXp(2);
    setSeen((s) => ({ ...s, [card.id]: known ? "known" : "forgot" }));
    setFlipped(false);
    setIdx((i) => (i + 1) % Math.max(1, visible.length));
  };

  const toggleFav = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const shuffle = () => {
    if (visible.length <= 1) return;
    let next = idx;
    while (next === idx) {
      next = Math.floor(Math.random() * visible.length);
    }
    setIdx(next);
    setFlipped(false);
  };

  const articleColor =
    card?.article === "der" ? "text-level-b1"
    : card?.article === "die" ? "text-level-c2"
    : card?.article === "das" ? "text-level-a1"
    : "";

  // Per-level counts (for filter pill badges)
  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: VOCAB.length };
    for (const c of VOCAB) map[c.level] = (map[c.level] ?? 0) + 1;
    return map;
  }, []);

  // Progress stats
  const knownCount = useMemo(
    () => Object.values(seen).filter((v) => v === "known").length,
    [seen]
  );

  return (
    <PageShell>
      {/* ========== Header ========== */}
      <header className="mb-8 pb-6 border-b border-ink-900/10 dark:border-white/8">
        <span className="label-eyebrow">Karteikarten · SRS</span>
        <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-[0.95]">
          Карточки
        </h1>
        <p className="mt-3 text-ink-600 dark:text-ink-200 max-w-xl">
          <b className="font-mono tabular-nums text-ink-700 dark:text-paper-100">
            {VOCAB.length}
          </b>{" "}
          карточек по всем уровням. Помнишь — XP. Забыл — повторим.
        </p>
      </header>

      {/* ========== Level filter + favorites toggle ========== */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {LEVEL_FILTERS.map((l) => (
          <button
            key={l}
            onClick={() => setLevelFilter(l)}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-bold tracking-wider transition border inline-flex items-center gap-1.5",
              levelFilter === l
                ? "border-marigold-500 bg-marigold-500 text-white"
                : "border-ink-900/10 dark:border-white/10 text-ink-600 dark:text-ink-200 hover:border-marigold-500/40"
            )}
          >
            {l === "ALL" ? "ВСЕ" : l}
            <span className="font-mono tabular-nums opacity-70">
              {counts[l] ?? 0}
            </span>
          </button>
        ))}

        <div className="hidden sm:block w-px h-5 bg-ink-900/10 dark:bg-white/10 mx-1" />

        <button
          onClick={() => setShowFavOnly((v) => !v)}
          className={cn(
            "px-3 py-1.5 rounded-md text-xs font-semibold transition border inline-flex items-center gap-1.5",
            showFavOnly
              ? "border-rust bg-rust/10 text-rust"
              : "border-ink-900/10 dark:border-white/10 text-ink-600 dark:text-ink-200 hover:border-rust/40"
          )}
        >
          <Heart className={cn("w-3.5 h-3.5", showFavOnly && "fill-rust")} />
          Избранное
          {favorites.length > 0 && (
            <span className="font-mono tabular-nums opacity-70">
              {favorites.length}
            </span>
          )}
        </button>

        <button
          onClick={shuffle}
          disabled={visible.length <= 1}
          className="px-3 py-1.5 rounded-md text-xs font-semibold transition border border-ink-900/10 dark:border-white/10 text-ink-600 dark:text-ink-200 hover:border-marigold-500/40 inline-flex items-center gap-1.5 disabled:opacity-40"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Случайно
        </button>

        <span className="ml-auto text-xs text-ink-500 dark:text-ink-300 font-mono tabular-nums">
          {visible.length}/{VOCAB.length} · знаю {knownCount}
        </span>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-8">
        {/* ========== Flashcard column ========== */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-md">
            {visible.length === 0 ? (
              <EmptyState
                onReset={() => {
                  setSearch("");
                  setLevelFilter("ALL");
                  setShowFavOnly(false);
                }}
              />
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-xs text-ink-500 dark:text-ink-300 tabular-nums">
                    Карточка {idx + 1}{" "}
                    <span className="text-ink-300">/</span> {visible.length}
                  </span>
                  {card && (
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
                  )}
                </div>

                {/* Card */}
                {card && (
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
                      style={{
                        transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)"
                      }}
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
                            <span
                              className={cn(
                                "font-normal mr-2 text-[0.65em]",
                                articleColor
                              )}
                            >
                              {card.article}
                            </span>
                          )}
                          {card.german}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speak(
                              (card.article ? card.article + " " : "") +
                                card.german
                            );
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
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speak(card.example);
                          }}
                          className="mt-5 inline-flex items-center gap-1.5 text-xs text-ink-500 dark:text-ink-300 hover:text-marigold-500 transition"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Прослушать пример
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action row */}
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() =>
                      setIdx((i) => (i === 0 ? visible.length - 1 : i - 1))
                    }
                    className="btn-ghost !px-3"
                    aria-label="Prev"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => review(false)}
                    className="btn-ghost"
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
                    onClick={() => setIdx((i) => (i + 1) % visible.length)}
                    className="btn-ghost !px-3"
                    aria-label="Next"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* ========== Word list ========== */}
        <aside className="surface !p-5 self-start">
          <span className="label-eyebrow">Список</span>
          <div className="rule-accent my-3" />

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск слова…"
              className="input pl-10 !py-2"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <p className="text-xs text-ink-500 dark:text-ink-300 py-6 text-center">
              Ничего не найдено
            </p>
          ) : (
            <ul className="space-y-1 max-h-[480px] overflow-y-auto -mx-1 px-1">
              <AnimatePresence>
                {visible.map((c, i) => (
                  <motion.li
                    key={c.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => {
                      setIdx(i);
                      setFlipped(false);
                    }}
                    className={cn(
                      "p-2.5 rounded-md cursor-pointer flex items-center gap-3 transition border",
                      card?.id === c.id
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
                      {favorites.includes(c.id) && (
                        <Heart className="w-3 h-3 fill-rust text-rust" />
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="surface !p-10 text-center">
      <Filter className="w-8 h-8 mx-auto text-ink-400" />
      <h3 className="mt-3 font-display text-xl font-semibold">
        Нет карточек под фильтр
      </h3>
      <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">
        Попробуй другой уровень или сбрось избранное.
      </p>
      <button onClick={onReset} className="btn-ghost mt-5">
        Сбросить фильтры
      </button>
    </div>
  );
}
