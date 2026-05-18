"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { sendChatMessage, type ChatMessage } from "@/lib/api";
import { SCENARIOS } from "@/lib/mock-data";
import {
  Send,
  Sparkles,
  CheckCircle2,
  Loader2,
  Mic,
  Volume2,
  BookOpen
} from "lucide-react";

const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default function ChatPage() {
  const user = useAuth((s) => s.user);
  const addXp = useAuth((s) => s.addXp);
  const [scenario, setScenario] = useState("free");
  const [level, setLevel] = useState<Level>(user?.level ?? "A1");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "ai",
      content:
        "Hallo! Ich bin dein KI-Tutor. Wir können auf Deutsch reden — keine Angst vor Fehlern. Ich korrigiere und erkläre alles. 😊",
      createdAt: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const userMsg: ChatMessage = {
      id: "u_" + Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString()
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const reply = await sendChatMessage(text, scenario, level);
      setMessages((m) => [...m, reply]);
      addXp(5);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          id: "e_" + Date.now(),
          role: "ai",
          content: "Entschuldigung, ich konnte nicht antworten. Versuch es nochmal.",
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  };

  const activeScenario = SCENARIOS.find((s) => s.id === scenario)!;

  return (
    <PageShell className="pb-4">
      <div className="grid lg:grid-cols-[280px_1fr] gap-5 h-[calc(100vh-180px)]">
        {/* Sidebar: scenarios + level */}
        <GlassCard className="overflow-y-auto">
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-500" />
            Сценарий
          </h2>
          <div className="space-y-1.5">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setScenario(s.id)}
                className={`w-full flex items-center gap-3 p-2.5 rounded-xl text-left transition ${
                  scenario === s.id
                    ? "bg-neon-gradient text-white shadow-glow"
                    : "hover:bg-white/60 dark:hover:bg-white/5"
                }`}
              >
                <span className="text-xl">{s.emoji}</span>
                <span className="text-sm font-medium">{s.title}</span>
              </button>
            ))}
          </div>

          <hr className="my-4 border-slate-200/50 dark:border-white/5" />

          <h2 className="font-semibold text-sm mb-3">Уровень</h2>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold transition ${
                  level === l
                    ? "bg-neon-gradient text-white shadow-glow"
                    : "bg-white/60 dark:bg-white/5 text-slate-600 dark:text-slate-300"
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Chat */}
        <GlassCard variant="strong" className="flex flex-col p-0 overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200/40 dark:border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{activeScenario.emoji}</span>
              <div>
                <div className="font-semibold text-sm">{activeScenario.title}</div>
                <div className="text-xs text-slate-500">{activeScenario.description}</div>
              </div>
            </div>
            <LevelBadge level={level} />
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className="max-w-[85%] space-y-2">
                    {m.role === "ai" && m.correction && (
                      <div className="glass rounded-2xl rounded-tl-sm px-4 py-3 text-sm bg-emerald-500/10 border-emerald-500/30 dark:bg-emerald-500/10">
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold mb-1">
                          <CheckCircle2 className="w-4 h-4" /> Правильно
                        </div>
                        <div className="text-slate-700 dark:text-slate-200">{m.correction}</div>
                        {m.explanation && (
                          <div className="mt-2 pt-2 border-t border-emerald-500/20 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                            {m.explanation}
                          </div>
                        )}
                      </div>
                    )}
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm ${
                        m.role === "user"
                          ? "bg-neon-gradient text-white rounded-tr-sm"
                          : "glass rounded-tl-sm"
                      }`}
                    >
                      {m.content}
                      {m.role === "ai" && (
                        <button
                          onClick={() => speak(m.content)}
                          className="ml-2 inline-flex align-middle text-slate-400 hover:text-brand-500"
                          aria-label="Speak"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <div className="flex justify-start">
                <div className="glass px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI печатает…
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={send}
            className="p-4 border-t border-slate-200/40 dark:border-white/5 flex items-center gap-2"
          >
            <button
              type="button"
              className="btn-ghost px-3"
              title="Speaking mode"
              onClick={() => alert("Открой /speaking для голосового режима")}
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Schreib auf Deutsch…"
              className="input flex-1"
              autoFocus
            />
            <button
              type="button"
              className="btn-ghost px-3"
              title="Подсказать"
              onClick={() => setInput("Kannst du mir die Grammatik erklären?")}
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button type="submit" className="btn-primary px-4" disabled={loading || !input.trim()}>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </GlassCard>
      </div>
    </PageShell>
  );
}
