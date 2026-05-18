"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import { WordCard } from "@/components/word-card";
import {
  searchWords,
  getStats,
  POS_LABELS,
  TOPIC_LABELS,
  TOPIC_GROUPS,
  type Word,
  type DictStats,
  type PartOfSpeech
} from "@/lib/dictionary";
import type { Level } from "@/lib/store";
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Filter,
  Sparkles,
  LayoutGrid,
  RotateCw,
  Shuffle
} from "lucide-react";
import { cn } from "@/lib/utils";

const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const POS_LIST: PartOfSpeech[] = [
  "NOUN",
  "VERB",
  "ADJ",
  "ADV",
  "PRON",
  "PREP",
  "CONJ",
  "INTJ",
  "PHRASE",
  "NUM"
];

export default function DictionaryPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialTopic = searchParams?.get("topic") ?? "";
  const initialGroup = searchParams?.get("group") ?? "";

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [level, setLevel] = useState<Level | "">("");
  const [pos, setPos] = useState<PartOfSpeech | "">("");
  const [topic, setTopic] = useState<string>(initialTopic);
  const [group, setGroup] = useState<string>(initialGroup);
  const [page, setPage] = useState(0);

  const [words, setWords] = useState<Word[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DictStats | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);

  const activeGroup = useMemo(
    () => TOPIC_GROUPS.find((g) => g.id === group) ?? null,
    [group]
  );

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setPage(0);
  }, [debounced, level, pos, topic, group]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (topic) params.set("topic", topic);
    if (group) params.set("group", group);
    const qsStr = params.toString();
    router.replace(qsStr ? `/dictionary?${qsStr}` : "/dictionary", { scroll: false });
  }, [topic, group, router]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const runSingle = async () => {
      const res = await searchWords({
        q: debounced,
        level,
        pos,
        topic,
        page,
        size: 30
      });
      if (cancelled) return;
      setWords(res.content);
      setTotal(res.totalElements);
      setPages(res.totalPages);
    };

    const runGroup = async () => {
      if (!activeGroup) return runSingle();
      const all: Word[] = [];
      for (const t of activeGroup.topics) {
        let p = 0;
        while (true) {
          const res = await searchWords({
            q: debounced,
            level,
            pos,
            topic: t,
            page: p,
            size: 100
          });
          all.push(...res.content);
          if (cancelled) return;
          if (p + 1 >= res.totalPages) break;
          p++;
        }
      }
      if (cancelled) return;
      const seen = new Set<string>();
      const unique = all.filter((w) =>
        seen.has(w.id) ? false : (seen.add(w.id), true)
      );
      unique.sort((a, b) => a.frequency - b.frequency);
      const size = 30;
      setWords(unique.slice(page * size, (page + 1) * size));
      setTotal(unique.length);
      setPages(Math.max(1, Math.ceil(unique.length / size)));
    };

    (group ? runGroup() : runSingle())
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [debounced, level, pos, topic, group, activeGroup, page]);

  useEffect(() => {
    getStats().then(setStats).catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("ld_dict_favorites");
      if (raw) setFavorites(new Set(JSON.parse(raw)));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("ld_dict_favorites", JSON.stringify([...favorites]));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearFilters = () => {
    setQuery("");
    setLevel("");
    setPos("");
    setTopic("");
    setGroup("");
  };

  const activeFilterCount = useMemo(
    () => [level, pos, topic, group, debounced].filter(Boolean).length,
    [level, pos, topic, group, debounced]
  );

  const topicEntries = useMemo(
    () =>
      Object.entries(TOPIC_LABELS).sort(([a], [b]) =>
        a.localeCompare(b, "ru")
      ),
    []
  );

  return (
    <PageShell>
      {/* ========== Editorial header ========== */}
      <header className="mb-10 pb-8 border-b border-ink-900/10 dark:border-white/8 flex items-end justify-between gap-6 flex-wrap">
        <div>
          <span className="label-eyebrow">Wörterbuch</span>
          <h1 className="mt-2 font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-[0.95]">
            Словарь
          </h1>
          {stats && (
            <p className="mt-3 text-ink-600 dark:text-ink-200 text-base">
              <b className="font-mono tabular-nums text-ink-900 dark:text-paper-50">
                {stats.total.toLocaleString()}
              </b>{" "}
              слов · A1 {stats.A1} · A2 {stats.A2} · B1 {stats.B1} · B2{" "}
              {stats.B2} · C1 {stats.C1} · C2 {stats.C2}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dictionary/topics" className="btn-primary">
            <LayoutGrid className="w-4 h-4" /> Темы
          </Link>
          <Link href="/vocabulary" className="btn-ghost">
            <Sparkles className="w-4 h-4" /> Карточки
          </Link>
        </div>
      </header>

      {/* Active group banner */}
      {activeGroup && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface !p-4 mb-5 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-md bg-marigold-500 text-white flex items-center justify-center text-xl font-semibold shrink-0">
            {activeGroup.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <span className="label-eyebrow">Группа</span>
            <div className="font-display font-semibold text-lg leading-tight truncate">
              {activeGroup.title}
            </div>
            <div className="text-xs text-ink-500 dark:text-ink-300 truncate">
              {activeGroup.description}
            </div>
          </div>
          <button
            onClick={() => setGroup("")}
            className="btn-ghost !px-2.5 shrink-0"
            aria-label="Clear group"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* ========== Stats grid ========== */}
      {stats && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-px bg-ink-900/10 dark:bg-white/8 border border-ink-900/10 dark:border-white/8 rounded-lg overflow-hidden mb-6">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(level === l ? "" : l)}
              className={cn(
                "p-3 sm:p-4 text-center transition group bg-paper-50 dark:bg-ink-800",
                level === l ? "bg-marigold-500/8" : "hover:bg-paper-100 dark:hover:bg-ink-700"
              )}
            >
              <LevelBadge level={l} solid={level === l} />
              <div className="font-display text-2xl sm:text-3xl font-semibold mt-2 tabular-nums">
                {stats[l].toLocaleString()}
              </div>
              <div className="text-[10px] uppercase tracking-widest text-ink-400 font-semibold">
                слов
              </div>
            </button>
          ))}
        </div>
      )}

      {/* ========== Search row ========== */}
      <div className="surface !p-3 mb-6">
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти слово на немецком или русском…"
              className="input pl-10 !py-2"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={cn(
              "btn-ghost relative !py-2",
              (showFilters || activeFilterCount > 0) && "border-marigold-500/40"
            )}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Фильтры</span>
            {activeFilterCount > 0 && (
              <span className="ml-1 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-marigold-500 text-white text-[10px] font-bold px-1">
                {activeFilterCount}
              </span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="btn-ghost !px-2.5 !py-2"
              title="Сбросить"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-ink-900/10 dark:border-white/8 space-y-4">
              <div>
                <span className="label-eyebrow">Часть речи</span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {POS_LIST.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPos(pos === p ? "" : p)}
                      className={cn(
                        "chip cursor-pointer transition",
                        pos === p
                          ? "bg-marigold-500 text-white border-marigold-500"
                          : "hover:border-marigold-500/40"
                      )}
                    >
                      <span aria-hidden>{POS_LABELS[p].emoji}</span>
                      <span>{POS_LABELS[p].label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="label-eyebrow">Тема</span>
                  <Link href="/dictionary/topics" className="btn-link text-[11px]">
                    Все темы →
                  </Link>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {topicEntries.map(([key, info]) => (
                    <button
                      key={key}
                      onClick={() => setTopic(topic === key ? "" : key)}
                      className={cn(
                        "chip cursor-pointer transition",
                        topic === key
                          ? "bg-marigold-500 text-white border-marigold-500"
                          : "hover:border-marigold-500/40"
                      )}
                    >
                      <span aria-hidden>{info.emoji}</span>
                      <span>{info.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* ========== Result count ========== */}
      <div className="flex items-center justify-between mb-4 px-1 gap-2 flex-wrap">
        <div className="text-sm text-ink-500 dark:text-ink-300 flex items-center gap-3">
          {loading ? "Ищу…" : (
            <span>
              <b className="font-mono tabular-nums text-ink-700 dark:text-paper-100">
                {total.toLocaleString()}
              </b>{" "}
              {plural(total)}
            </span>
          )}
          {!loading && total > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-ink-400">
              <RotateCw className="w-3 h-3" />
              кликни на карточку — увидишь перевод
            </span>
          )}
        </div>
        <button
          onClick={() => setPage(Math.floor(Math.random() * Math.max(1, pages)))}
          className="text-xs text-ink-500 dark:text-ink-300 hover:text-marigold-500 inline-flex items-center gap-1 transition"
          title="Случайная страница"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Случайно
        </button>
      </div>

      {/* ========== Results ========== */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-60 rounded-xl" />
          ))}
        </div>
      ) : words.length === 0 ? (
        <div className="surface text-center py-16">
          <BookOpen className="w-10 h-10 mx-auto text-ink-300" />
          <p className="mt-3 text-ink-500">Ничего не найдено</p>
          <button onClick={clearFilters} className="btn-ghost mt-4">
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {words.map((w, i) => (
            <WordCard
              key={w.id}
              word={w}
              index={i}
              favored={favorites.has(w.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="btn-ghost disabled:opacity-40 !px-3"
            aria-label="Prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono text-sm text-ink-500 dark:text-ink-300 tabular-nums px-3">
            {page + 1} / {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            disabled={page >= pages - 1}
            className="btn-ghost disabled:opacity-40 !px-3"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </PageShell>
  );
}

function plural(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "слово";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "слова";
  return "слов";
}
