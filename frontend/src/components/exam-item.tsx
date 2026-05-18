"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Volume2,
  Mic,
  MicOff,
  AlertTriangle,
  Play,
  Square
} from "lucide-react";
import type { SafeItem, AnswerValue } from "@/lib/exams";
import { cn } from "@/lib/utils";

interface Props {
  item: SafeItem;
  /** Optional shared context resolved by parent (when sharedContextId is set). */
  sharedContext?: string;
  index: number;
  total: number;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

/**
 * Renders one exam item according to its `kind`.
 * Self-contained — owns the audio play count for listening items, the
 * Speech-to-Text state for speaking items, and the live word counter
 * for writing items. Never reveals correctness.
 */
export function ExamItem({
  item,
  sharedContext,
  index,
  total,
  value,
  onChange
}: Props) {
  const ctx = item.context ?? sharedContext;

  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="surface !p-6"
    >
      {/* Item header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="label-eyebrow">
            Aufgabe {index + 1} / {total}
          </span>
          {item.instruction && (
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-300 leading-relaxed">
              {item.instruction}
            </p>
          )}
        </div>
        <span className="font-mono text-[10px] tracking-widest text-ink-400 font-semibold whitespace-nowrap">
          {item.points} {item.points === 1 ? "БАЛЛ" : "БАЛЛОВ"}
        </span>
      </div>

      <div className="rule-accent mb-5" />

      {/* Optional reading context (shared between items) */}
      {ctx && (
        <div className="mb-5 p-4 rounded-md bg-paper-100 dark:bg-ink-700 border-l-2 border-marigold-500">
          <div className="font-serif whitespace-pre-line text-[15px] leading-relaxed text-ink-800 dark:text-paper-100">
            {ctx}
          </div>
        </div>
      )}

      {/* Listening audio */}
      {item.kind !== "WRITING" && item.kind !== "SPEAKING" && item.audioText && (
        <ListeningPlayer text={item.audioText} maxPlays={item.maxPlays ?? 2} />
      )}

      {/* Prompt */}
      {item.prompt && (
        <p className="font-display text-lg sm:text-xl leading-snug whitespace-pre-line text-ink-900 dark:text-paper-50 mb-5">
          {item.prompt}
        </p>
      )}

      {/* Body — switch on kind */}
      {(item.kind === "MCQ" || item.kind === "TRUE_FALSE") && (
        <McqBody item={item} value={value} onChange={onChange} />
      )}
      {item.kind === "CLOZE" && (
        <ClozeBody value={value} onChange={onChange} />
      )}
      {item.kind === "MATCH" && (
        <MatchBody item={item} value={value} onChange={onChange} />
      )}
      {item.kind === "SHORT_ANSWER" && (
        <ShortAnswerBody value={value} onChange={onChange} />
      )}
      {item.kind === "WRITING" && (
        <WritingBody item={item} value={value} onChange={onChange} />
      )}
      {item.kind === "SPEAKING" && (
        <SpeakingBody item={item} value={value} onChange={onChange} />
      )}
    </motion.div>
  );
}

/* ============================================================ */
/*  Listening: TTS player with max-plays                         */
/* ============================================================ */
function ListeningPlayer({ text, maxPlays }: { text: string; maxPlays: number }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
    }
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const play = () => {
    if (!supported || playing || plays >= maxPlays) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    u.onend = () => {
      setPlaying(false);
      setPlays((n) => n + 1);
    };
    u.onerror = () => setPlaying(false);
    setPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const stop = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
  };

  const remaining = Math.max(0, maxPlays - plays);

  return (
    <div className="surface-2 !p-4 mb-5 flex items-center gap-4">
      <button
        onClick={playing ? stop : play}
        disabled={!supported || (!playing && remaining === 0)}
        className="w-12 h-12 rounded-full bg-marigold-500 text-white flex items-center justify-center hover:bg-marigold-600 transition disabled:opacity-40 disabled:pointer-events-none"
        aria-label={playing ? "Stop" : "Play"}
      >
        {playing ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
      </button>
      <div className="flex-1 min-w-0">
        <div className="text-[11px] uppercase tracking-widest text-ink-400 font-semibold flex items-center gap-2">
          <Volume2 className="w-3.5 h-3.5" />
          Прослушайте
        </div>
        <div className="text-sm text-ink-600 dark:text-ink-200 mt-0.5">
          {!supported
            ? "Браузер не поддерживает синтез речи. Используйте Chrome / Edge."
            : remaining === 0
            ? "Лимит прослушиваний исчерпан."
            : `Осталось прослушиваний: ${remaining} из ${maxPlays}`}
        </div>
      </div>
      {/* Equalizer */}
      <div className="hidden sm:flex items-end gap-0.5 h-8">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "w-0.5 rounded-full bg-marigold-500 transition-all",
              playing ? "animate-pulse" : "opacity-30"
            )}
            style={{ height: `${10 + ((i * 7) % 22)}px`, animationDelay: `${i * 70}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

/* ============================================================ */
/*  MCQ / TRUE_FALSE                                             */
/* ============================================================ */
function McqBody({
  item,
  value,
  onChange
}: {
  item: SafeItem;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const picked = typeof value === "number" ? value : null;
  return (
    <div className="grid sm:grid-cols-2 gap-2">
      {(item.options ?? []).map((opt, i) => {
        const active = picked === i;
        return (
          <button
            key={i}
            onClick={() => onChange(i)}
            className={cn(
              "p-4 rounded-md border-2 text-left text-sm transition flex items-center gap-3",
              active
                ? "border-marigold-500 bg-marigold-500/8 text-ink-900 dark:text-paper-50"
                : "border-ink-900/10 dark:border-white/10 hover:border-marigold-500/40 bg-paper-50 dark:bg-ink-800"
            )}
          >
            <span
              className={cn(
                "w-6 h-6 rounded-full border-2 flex items-center justify-center font-mono text-[11px] font-semibold shrink-0",
                active
                  ? "border-marigold-500 bg-marigold-500 text-white"
                  : "border-ink-900/20 dark:border-white/15 text-ink-500"
              )}
              aria-hidden
            >
              {String.fromCharCode(65 + i)}
            </span>
            <span className="flex-1">{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================ */
/*  CLOZE — single short fill-in                                 */
/* ============================================================ */
function ClozeBody({
  value,
  onChange
}: {
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const v = typeof value === "string" ? value : "";
  return (
    <input
      type="text"
      value={v}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Вставьте слово"
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      className="input !text-lg !py-3 !px-4 max-w-md"
    />
  );
}

/* ============================================================ */
/*  SHORT_ANSWER                                                 */
/* ============================================================ */
function ShortAnswerBody({
  value,
  onChange
}: {
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const v = typeof value === "string" ? value : "";
  return (
    <textarea
      value={v}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Ваш ответ…"
      rows={3}
      className="input !py-3 resize-y"
    />
  );
}

/* ============================================================ */
/*  MATCH — pair sources to targets                              */
/* ============================================================ */
function MatchBody({
  item,
  value,
  onChange
}: {
  item: SafeItem;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const sources = item.matchSources ?? [];
  const targets = item.matchTargets ?? [];
  const picks: (number | null)[] = Array.isArray(value)
    ? sources.map((_, i) => (value[i] as number | null) ?? null)
    : Array(sources.length).fill(null);

  const usedTargets = picks.filter((x) => x !== null) as number[];

  const setPick = (sourceIdx: number, targetIdx: number | null) => {
    const next = [...picks];
    next[sourceIdx] = targetIdx;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {sources.map((src, sIdx) => (
        <div
          key={sIdx}
          className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-start p-3 rounded-md border border-ink-900/10 dark:border-white/8"
        >
          <div className="flex gap-3">
            <span className="font-mono text-[11px] tracking-widest text-marigold-500 font-semibold shrink-0 mt-0.5">
              {sIdx + 1}.
            </span>
            <p className="text-sm leading-relaxed">{src}</p>
          </div>
          <div className="sm:min-w-[240px]">
            <select
              value={picks[sIdx] === null ? "" : String(picks[sIdx])}
              onChange={(e) =>
                setPick(sIdx, e.target.value === "" ? null : Number(e.target.value))
              }
              className="input !py-2"
            >
              <option value="">— выбрать —</option>
              {targets.map((t, tIdx) => {
                const used = usedTargets.includes(tIdx) && picks[sIdx] !== tIdx;
                return (
                  <option key={tIdx} value={tIdx} disabled={used}>
                    {t}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================================ */
/*  WRITING — long-form with live word counter                   */
/* ============================================================ */
function WritingBody({
  item,
  value,
  onChange
}: {
  item: SafeItem;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const v = typeof value === "string" ? value : "";
  const words = v.trim() === "" ? 0 : v.trim().split(/\s+/).length;
  const min = item.minWords ?? 0;
  const max = item.maxWords ?? 0;

  const status =
    min > 0 && words < min
      ? { label: `Минимум ${min} слов`, tone: "text-rust" }
      : max > 0 && words > max
      ? { label: `Рекомендовано до ${max} слов`, tone: "text-sand" }
      : { label: "В пределах нормы", tone: "text-moss" };

  return (
    <div>
      <textarea
        value={v}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Schreiben Sie Ihren Text auf Deutsch…"
        rows={14}
        className="input !py-3 resize-y font-serif !text-[15px] leading-relaxed"
        spellCheck={false}
      />
      <div className="mt-2 flex items-center justify-between text-[12px]">
        <span className={cn("font-semibold", status.tone)}>{status.label}</span>
        <span className="font-mono tabular-nums text-ink-500 dark:text-ink-300">
          {words} {words === 1 ? "слово" : "слов"}
          {min > 0 && (
            <>
              {" · "}
              мин <b>{min}</b>
            </>
          )}
          {max > 0 && (
            <>
              {" · "}
              макс <b>{max}</b>
            </>
          )}
        </span>
      </div>
    </div>
  );
}

/* ============================================================ */
/*  SPEAKING — Speech-to-Text with manual review                 */
/* ============================================================ */
type SpeechRecognitionLike = {
  start: () => void;
  stop: () => void;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: any) => void) | null;
};

function SpeakingBody({
  item,
  value,
  onChange
}: {
  item: SafeItem;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
}) {
  const transcript = typeof value === "string" ? value : "";
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const r: SpeechRecognitionLike = new SR();
    r.lang = "de-DE";
    r.continuous = true;
    r.interimResults = true;

    r.onresult = (e: any) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript + " ";
        else interimText += res[0].transcript;
      }
      if (finalText) {
        onChange((transcript + " " + finalText).trim());
        setInterim("");
      } else {
        setInterim(interimText);
      }
    };
    r.onend = () => setRecording(false);
    r.onerror = () => setRecording(false);
    recRef.current = r;
    return () => {
      try {
        r.stop();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tick the elapsed timer while recording
  useEffect(() => {
    if (recording) {
      const startedAt = Date.now() - elapsed * 1000;
      tickRef.current = window.setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAt) / 1000));
      }, 250);
    } else if (tickRef.current !== null) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    return () => {
      if (tickRef.current !== null) clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recording]);

  const toggle = () => {
    if (!recRef.current) return;
    if (recording) {
      recRef.current.stop();
      setRecording(false);
    } else {
      try {
        recRef.current.start();
        setRecording(true);
      } catch {
        /* already started */
      }
    }
  };

  const target = item.speakingSeconds ?? 60;
  const reachedTarget = elapsed >= target;
  const words = transcript.trim() === "" ? 0 : transcript.trim().split(/\s+/).length;

  return (
    <div className="space-y-4">
      {!supported && (
        <div className="p-3 rounded-md bg-rust/10 border-l-2 border-rust text-sm flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rust shrink-0 mt-0.5" />
          <span>
            Браузер не поддерживает распознавание речи. Используйте Chrome / Edge.
            Можно ввести ответ текстом ниже.
          </span>
        </div>
      )}

      {/* Mic + timer */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          disabled={!supported}
          className={cn(
            "relative w-16 h-16 rounded-full flex items-center justify-center text-white transition disabled:opacity-40",
            recording ? "bg-rust" : "bg-marigold-500 hover:bg-marigold-600"
          )}
          aria-label={recording ? "Stop" : "Record"}
        >
          {recording ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          {recording && (
            <span className="absolute inset-0 rounded-full bg-rust/40 animate-ping" />
          )}
        </button>
        <div className="flex-1">
          <div className="text-[11px] uppercase tracking-widest text-ink-400 font-semibold">
            {recording ? "Запись…" : "Готов к записи"}
          </div>
          <div className="font-mono text-2xl tabular-nums">
            {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
            {String(elapsed % 60).padStart(2, "0")}
            <span className="text-ink-400 text-base font-normal">
              {" "}
              / {String(Math.floor(target / 60)).padStart(2, "0")}:
              {String(target % 60).padStart(2, "0")}
            </span>
          </div>
          {reachedTarget && (
            <div className="text-[11px] text-moss font-semibold mt-1">
              ✓ Минимальная длительность достигнута
            </div>
          )}
        </div>
      </div>

      {/* Transcript */}
      <div>
        <span className="label-eyebrow">Расшифровка (можно править)</span>
        <textarea
          value={transcript + (interim ? " " + interim : "")}
          onChange={(e) => onChange(e.target.value)}
          rows={6}
          placeholder="Распознанная речь появится здесь. Вы можете отредактировать текст вручную перед сдачей."
          className="input mt-1.5 !py-3 resize-y font-serif !text-[15px] leading-relaxed"
        />
        <div className="mt-2 text-[12px] font-mono tabular-nums text-ink-500 dark:text-ink-300">
          {words} {words === 1 ? "слово" : "слов"}
        </div>
      </div>
    </div>
  );
}
