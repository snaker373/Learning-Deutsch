"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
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
  Library,
  Shuffle,
  LayoutGrid,
  RotateCw
} from "lucide-react";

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

  // Read initial state from URL (?topic=… or ?group=…)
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

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  // Reset to first page when filters change
  useEffect(() => {
    setPage(0);
  }, [debounced, level, pos, topic, group]);

  // Sync URL when topic/group changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (topic) params.set("topic", topic);
    if (group) params.set("group", group);
    const qsStr = params.toString();
    router.replace(qsStr ? `/dictionary?${qsStr}` : "/dictionary", { scroll: false });
  }, [topic, group, router]);

  // Fetch results.
  // - If a group is active, fetch all topics in that group and merge client-side
  //   (groups have a small fixed topic list, so this stays cheap).
  // - Otherwise just call the API once.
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
      // Fetch each topic, accumulate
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
      // Dedupe by id
      const seen = new Set<string>();
      const unique = all.filter((w) =>
        seen.has(w.id) ? false : (seen.add(w.id), true)
      );
      // Sort by frequency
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

  // Fetch stats once
  useEffect(() => {
    getStats().then(setStats).catch(() => {});
  }, []);

  // Persist favorites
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
    () =>
      [level, pos, topic, group, debounced].filter(Boolean).length,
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
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Library className="w-8 h-8 text-brand-500" />
            Словарь
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            {stats ? (
              <>
                <b>{stats.total.toLocaleString()}</b> слов · A1: {stats.A1} ·
                A2: {stats.A2} · B1: {stats.B1} · B2: {stats.B2} · C1:{" "}
                {stats.C1} · C2: {stats.C2}
              </>
            ) : (
              "Поиск, фильтры по уровню, частям речи и темам."
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/dictionary/topics" className="btn-primary text-sm">
            <LayoutGrid className="w-4 h-4" /> Темы
          </Link>
          <Link href="/vocabulary" className="btn-ghost text-sm">
            <Sparkles className="w-4 h-4" /> Карточки
          </Link>
        </div>
      </div>

      {/* Active group banner */}
      {activeGroup && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4"
        >
          <GlassCard className="!p-4 flex items-center gap-3 relative overflow-hidden">
            <div
              className={`absolute -inset-1 opacity-15 blur-2xl bg-gradient-to-r ${activeGroup.gradient} pointer-events-none`}
            />
            <div
              className={`relative w-11 h-11 rounded-xl bg-gradient-to-br ${activeGroup.gradient} flex items-center justify-center text-2xl shadow-glow shrink-0`}
            >
              {activeGroup.emoji}
            </div>
            <div className="relative flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Группа
              </div>
              <div className="font-semibold truncate">{activeGroup.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeGroup.description}
              </div>
            </div>
            <button
              onClick={() => setGroup("")}
              className="btn-ghost text-sm shrink-0"
              aria-label="Clear group"
            >
              <X className="w-4 h-4" />
            </button>
          </GlassCard>
        </motion.div>
      )}

      {/* Stats grid */}
      {stats && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(level === l ? "" : l)}
              className={`glass !p-3 text-center transition ${
                level === l
                  ? "ring-2 ring-brand-500/50 shadow-glow"
                  : "hover:scale-105"
              }`}
            >
              <LevelBadge level={l} />
              <div className="text-base sm:text-lg font-bold mt-2">
                {stats[l].toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500">слов</div>
            </button>
          ))}
        </div>
      )}

      {/* Search + filter trigger */}
      <GlassCard className="!p-3 mb-4">
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Найти слово на немецком или русском…"
              className="input pl-10 !py-2"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((v) => !v)}
            className={`btn-ghost relative ${
              showFilters || activeFilterCount > 0 ? "ring-2 ring-brand-500/40" : ""
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Фильтры</span>
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-neon-gradient text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="btn-ghost text-sm" title="Сбросить">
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
            <div className="mt-3 pt-3 border-t border-slate-200/50 dark:border-white/5 space-y-3">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
                  Часть речи
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POS_LIST.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPos(pos === p ? "" : p)}
                      className={`chip cursor-pointer transition ${
                        pos === p
                          ? "bg-neon-gradient !text-white !border-transparent"
                          : ""
                      }`}
                    >
                      <span>{POS_LABELS[p].emoji}</span>
                      <span>{POS_LABELS[p].label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-1.5 flex items-center justify-between">
                  <span>Тема</span>
                  <Link
                    href="/dictionary/topics"
                    className="text-brand-500 hover:underline normal-case"
                  >
                    Все темы →
                  </Link>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {topicEntries.map(([key, info]) => (
                    <button
                      key={key}
                      onClick={() => setTopic(topic === key ? "" : key)}
                      className={`chip cursor-pointer transition ${
                        topic === key
                          ? "bg-neon-gradient !text-white !border-transparent"
                          : ""
                      }`}
                    >
                      <span>{info.emoji}</span>
                      <span>{info.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </GlassCard>

      {/* Results header */}
      <div className="flex items-center justify-between mb-3 px-1 gap-2 flex-wrap">
        <div className="text-sm text-slate-500 flex items-center gap-2">
          {loading ? "Ищу…" : `${total.toLocaleString()} ${plural(total)}`}
          {!loading && total > 0 && (
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400">
              <RotateCw className="w-3 h-3" />
              кликни на карточку — увидишь перевод
            </span>
          )}
        </div>
        <button
          onClick={() => setPage(Math.floor(Math.random() * Math.max(1, pages)))}
          className="text-xs text-slate-500 hover:text-brand-500 flex items-center gap-1"
          title="Случайная страница"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Случайно
        </button>
      </div>

      {/* Results grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : words.length === 0 ? (
        <GlassCard className="text-center py-16">
          <BookOpen className="w-12 h-12 mx-auto text-slate-400" />
          <p className="text-slate-500 mt-3">Ничего не найдено</p>
          <button onClick={clearFilters} className="btn-ghost mt-4">
            Сбросить фильтры
          </button>
        </GlassCard>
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
        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="btn-ghost disabled:opacity-40"
            aria-label="Prev"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="chip">
            Страница <b>{page + 1}</b> / {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages - 1, p + 1))}
            disabled={page >= pages - 1}
            className="btn-ghost disabled:opacity-40"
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
