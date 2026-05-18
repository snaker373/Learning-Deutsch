"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { Skeleton } from "@/components/skeleton";
import { WordCard } from "@/components/word-card";
import { useToast } from "@/components/toast";
import {
  getWord,
  randomWords,
  POS_LABELS,
  TOPIC_LABELS,
  type Word
} from "@/lib/dictionary";
import {
  ArrowLeft,
  Volume2,
  Heart,
  Copy,
  MessageCircle,
  Sparkles,
  Languages,
  ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function WordDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const toast = useToast();

  const [word, setWord] = useState<Word | null>(null);
  const [related, setRelated] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [favored, setFavored] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    getWord(id)
      .then(async (w) => {
        if (cancelled) return;
        setWord(w);
        if (w) {
          const r = await randomWords(w.level, 6);
          if (!cancelled) setRelated(r.filter((x) => x.id !== w.id).slice(0, 6));
        }
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Hydrate favorite state
  useEffect(() => {
    if (typeof window === "undefined" || !word) return;
    try {
      const raw = localStorage.getItem("ld_dict_favorites");
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        setFavored(arr.includes(word.id));
      }
    } catch {
      /* ignore */
    }
  }, [word]);

  const toggleFavorite = () => {
    if (!word) return;
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("ld_dict_favorites");
      const arr = raw ? (JSON.parse(raw) as string[]) : [];
      const idx = arr.indexOf(word.id);
      if (idx >= 0) {
        arr.splice(idx, 1);
        setFavored(false);
        toast.info("Убрано из избранного");
      } else {
        arr.push(word.id);
        setFavored(true);
        toast.success("Добавлено в избранное");
      }
      localStorage.setItem("ld_dict_favorites", JSON.stringify(arr));
    } catch {
      /* ignore */
    }
  };

  const speak = (text: string, slow = false) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.error("Браузер не поддерживает синтез речи");
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = slow ? 0.6 : 0.9;
    window.speechSynthesis.speak(u);
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Скопировано");
    } catch {
      toast.error("Не удалось скопировать");
    }
  };

  if (loading) {
    return (
      <PageShell>
        <Skeleton className="h-80 rounded-2xl mb-4" />
        <Skeleton className="h-32 rounded-2xl" />
      </PageShell>
    );
  }

  if (!word) {
    return (
      <PageShell>
        <GlassCard className="text-center py-20">
          <div className="text-5xl mb-3">🤷</div>
          <h2 className="text-xl font-bold">Слово не найдено</h2>
          <Link href="/dictionary" className="btn-primary mt-5 inline-flex">
            <ArrowLeft className="w-4 h-4" /> Обратно к словарю
          </Link>
        </GlassCard>
      </PageShell>
    );
  }

  const pos = POS_LABELS[word.pos];
  const topic = word.topic ? TOPIC_LABELS[word.topic] : null;
  const fullForm = (word.article ? word.article + " " : "") + word.lemma;

  const articleColor =
    word.article === "der"
      ? "text-sky-500"
      : word.article === "die"
      ? "text-rose-500"
      : word.article === "das"
      ? "text-emerald-500"
      : "";

  return (
    <PageShell>
      <button
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-500 mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Назад
      </button>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        {/* Main */}
        <GlassCard variant="strong" className="relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-neon-gradient opacity-15 blur-3xl pointer-events-none" />

          <div className="relative">
            {/* Header */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <LevelBadge level={word.level} />
              <span className="chip">
                <span>{pos.emoji}</span>
                <span>{pos.label}</span>
              </span>
              {topic && (
                <span className="chip">
                  <span>{topic.emoji}</span>
                  <span>{topic.label}</span>
                </span>
              )}
              <button
                onClick={toggleFavorite}
                className="ml-auto chip cursor-pointer hover:bg-white/90 dark:hover:bg-white/10 transition"
              >
                <Heart
                  className={cn("w-3.5 h-3.5", favored && "fill-rose-500 text-rose-500")}
                />
                <span>{favored ? "В избранном" : "В избранное"}</span>
              </button>
            </div>

            {/* Lemma */}
            <motion.div
              key={word.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-baseline gap-3 flex-wrap"
            >
              <h1 className="text-5xl sm:text-6xl font-black tracking-tight">
                {word.article && (
                  <span className={cn("font-medium mr-3 text-3xl sm:text-4xl", articleColor)}>
                    {word.article}
                  </span>
                )}
                <span className="neon-text">{word.lemma}</span>
              </h1>
            </motion.div>

            {/* Translation */}
            <p className="text-lg text-slate-700 dark:text-slate-200 mt-3 font-medium">
              {word.translation}
            </p>

            {/* Audio buttons */}
            <div className="flex flex-wrap gap-2 mt-5">
              <button onClick={() => speak(fullForm)} className="btn-primary">
                <Volume2 className="w-4 h-4" /> Послушать
              </button>
              <button onClick={() => speak(fullForm, true)} className="btn-ghost">
                <Volume2 className="w-4 h-4" /> Медленно
              </button>
              <button onClick={() => copyText(word.lemma)} className="btn-ghost">
                <Copy className="w-4 h-4" /> Скопировать
              </button>
            </div>

            {/* Forms */}
            {(word.plural || word.forms) && (
              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {word.plural && (
                  <div className="glass !p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Множественное число
                    </div>
                    <div className="text-lg font-semibold mt-1">
                      die {word.plural}
                    </div>
                  </div>
                )}
                {word.forms && (
                  <div className="glass !p-3">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                      Основные формы
                    </div>
                    <div className="text-base font-semibold mt-1 font-mono">
                      {word.forms}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Example */}
            <div className="mt-6 pt-6 border-t border-slate-200/50 dark:border-white/5">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
                <Sparkles className="w-3 h-3" />
                Пример использования
              </div>
              <div className="glass !p-4 relative group">
                <p className="text-lg font-medium leading-relaxed">{word.example}</p>
                {word.exampleRu && (
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 italic flex items-start gap-1.5">
                    <Languages className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    {word.exampleRu}
                  </p>
                )}
                <button
                  onClick={() => speak(word.example)}
                  className="absolute top-3 right-3 text-slate-400 hover:text-brand-500 transition opacity-0 group-hover:opacity-100"
                  aria-label="Speak example"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link
                href={`/chat?seed=${encodeURIComponent("Verwende das Wort '" + word.lemma + "' in einem Satz und erkläre seine Bedeutung.")}`}
                className="btn-primary"
              >
                <MessageCircle className="w-4 h-4" /> Спросить у AI
              </Link>
              <Link href="/vocabulary" className="btn-ghost">
                <Sparkles className="w-4 h-4" /> Учить как карточку
              </Link>
            </div>
          </div>
        </GlassCard>

        {/* Sidebar — related */}
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              Похожий уровень ({word.level})
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {related.map((w) => (
                <Link
                  key={w.id}
                  href={`/dictionary/${w.id}`}
                  className="glass !p-3 hover:scale-[1.02] transition flex items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">
                      {w.article && (
                        <span className="text-slate-400 mr-1 text-sm">{w.article}</span>
                      )}
                      {w.lemma}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{w.translation}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </Link>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h3 className="font-semibold mb-3">💡 Подсказка</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>🔊 Жми «Медленно» — лучше услышишь окончания.</li>
              <li>💬 Попроси AI составить ещё один пример с этим словом.</li>
              <li>❤️ Добавь в избранное — увидишь в карточках.</li>
            </ul>
          </GlassCard>
        </div>
      </div>

      {/* Related grid for wider screens */}
      {related.length > 0 && (
        <div className="mt-8">
          <h2 className="font-semibold mb-3 text-lg">Ещё слова уровня {word.level}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {related.map((w, i) => (
              <WordCard key={w.id} word={w} index={i} />
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}
