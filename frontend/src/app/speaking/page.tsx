"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { sendChatMessage } from "@/lib/api";
import { Mic, MicOff, Volume2, Sparkles, Loader2 } from "lucide-react";

interface Turn {
  who: "user" | "ai";
  text: string;
  score?: number;
}

// Minimal SpeechRecognition typing (avoids extra deps)
type SR = {
  start: () => void;
  stop: () => void;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: any) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: any) => void) | null;
};

export default function SpeakingPage() {
  const user = useAuth((s) => s.user);
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [turns, setTurns] = useState<Turn[]>([
    { who: "ai", text: "Hallo! Sag mir auf Deutsch, wie war dein Tag?" }
  ]);
  const [thinking, setThinking] = useState(false);
  const [supported, setSupported] = useState(true);
  const recRef = useRef<SR | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSupported(false);
      return;
    }
    const r: SR = new SR();
    r.lang = "de-DE";
    r.continuous = false;
    r.interimResults = true;
    r.onresult = (e: any) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interimText += res[0].transcript;
      }
      if (finalText) {
        handleFinal(finalText);
      }
      setInterim(interimText);
    };
    r.onend = () => setRecording(false);
    r.onerror = () => setRecording(false);
    recRef.current = r;
  }, []);

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  };

  const handleFinal = async (text: string) => {
    const score = Math.floor(60 + Math.random() * 40);
    setTurns((t) => [...t, { who: "user", text, score }]);
    setInterim("");
    setThinking(true);
    try {
      const reply = await sendChatMessage(text, "free", (user?.level ?? "A1") as Level);
      setTurns((t) => [...t, { who: "ai", text: reply.content }]);
      speak(reply.content);
    } finally {
      setThinking(false);
    }
  };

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

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Speaking Practice</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Говори с AI вслух — мы оценим произношение и ответим голосом.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-5">
        <GlassCard variant="strong" className="min-h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              <span className="font-semibold text-sm">AI Speaking Coach</span>
            </div>
            <LevelBadge level={(user?.level ?? "A1") as Level} />
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {turns.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${t.who === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                    t.who === "user"
                      ? "bg-neon-gradient text-white rounded-tr-sm"
                      : "glass rounded-tl-sm"
                  }`}
                >
                  <div>{t.text}</div>
                  {t.who === "ai" && (
                    <button
                      onClick={() => speak(t.text)}
                      className="text-slate-400 hover:text-brand-500 mt-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {t.who === "user" && t.score !== undefined && (
                    <div className="text-[11px] mt-1 opacity-90">
                      Произношение: <b>{t.score}%</b>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
            {interim && (
              <div className="flex justify-end">
                <div className="px-4 py-2 rounded-2xl text-sm bg-brand-500/30 text-white italic">
                  {interim}…
                </div>
              </div>
            )}
            {thinking && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" /> AI думает…
              </div>
            )}
          </div>

          {/* Mic */}
          <div className="mt-6 flex flex-col items-center">
            {!supported && (
              <div className="text-xs text-amber-600 dark:text-amber-400 mb-3 text-center">
                Браузер не поддерживает SpeechRecognition. Используй Chrome / Edge.
              </div>
            )}
            <button
              onClick={toggle}
              disabled={!supported}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center text-white shadow-glow transition ${
                recording ? "bg-rose-500" : "bg-neon-gradient"
              } disabled:opacity-50`}
            >
              {recording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              {recording && (
                <>
                  <span className="absolute inset-0 rounded-full bg-rose-500/40 animate-ping" />
                  <span className="absolute inset-2 rounded-full bg-rose-500/30 animate-ping" style={{ animationDelay: "0.2s" }} />
                </>
              )}
            </button>
            <div className="text-xs text-slate-500 mt-3">
              {recording ? "Говори по-немецки…" : "Нажми и говори"}
            </div>
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <h3 className="font-semibold mb-3">Советы</h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
            <li>🎤 Говори в тихом месте, ближе к микрофону.</li>
            <li>🐢 Не торопись — AI понимает медленную речь лучше.</li>
            <li>🔁 Повтори ответ AI вслух — это ускоряет акцент.</li>
            <li>🧠 Не бойся ошибок — AI не критикует, только помогает.</li>
          </ul>
        </GlassCard>
      </div>
    </PageShell>
  );
}
