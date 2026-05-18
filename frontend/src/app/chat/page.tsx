"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { TypingIndicator } from "@/components/typing-indicator";
import { Avatar } from "@/components/avatar";
import { useToast } from "@/components/toast";
import { useAuth, type Level } from "@/lib/store";
import { sendChatMessage, type ChatMessage } from "@/lib/api";
import { SCENARIOS, SLASH_COMMANDS, SUGGESTED_REPLIES } from "@/lib/mock-data";
import {
  Send,
  Sparkles,
  CheckCircle2,
  Mic,
  Volume2,
  Lightbulb,
  Plus,
  History,
  Trash2,
  Copy,
  Wand2,
  X
} from "lucide-react";

const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

interface Conversation {
  id: string;
  title: string;
  scenario: string;
  level: Level;
  messages: ChatMessage[];
  updatedAt: number;
}

const STORAGE_KEY = "ld_conversations_v1";

function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Conversation[]) : [];
  } catch {
    return [];
  }
}

function saveConversations(list: Conversation[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore quota */
  }
}

function newConversation(scenario: string, level: Level): Conversation {
  const sc = SCENARIOS.find((s) => s.id === scenario)!;
  return {
    id: "c_" + Date.now(),
    title: sc.title,
    scenario,
    level,
    messages: [
      {
        id: "welcome",
        role: "ai",
        content:
          "Hallo! Ich bin dein KI-Tutor. Wir können auf Deutsch reden — keine Angst vor Fehlern. Ich korrigiere und erkläre alles. 😊",
        createdAt: new Date().toISOString()
      }
    ],
    updatedAt: Date.now()
  };
}

export default function ChatPage() {
  const user = useAuth((s) => s.user);
  const addXp = useAuth((s) => s.addXp);
  const toast = useToast();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [slashIdx, setSlashIdx] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hydrate from localStorage on first mount
  useEffect(() => {
    const stored = loadConversations();
    if (stored.length > 0) {
      setConversations(stored);
      setActiveId(stored[0].id);
    } else {
      const initial = newConversation("free", (user?.level ?? "A1") as Level);
      setConversations([initial]);
      setActiveId(initial.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist
  useEffect(() => {
    if (conversations.length > 0) saveConversations(conversations);
  }, [conversations]);

  const active = useMemo(
    () => conversations.find((c) => c.id === activeId) ?? conversations[0],
    [conversations, activeId]
  );

  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === active?.scenario) ?? SCENARIOS[0],
    [active]
  );

  const suggestedReplies = useMemo(
    () => SUGGESTED_REPLIES[active?.scenario ?? "free"] ?? [],
    [active?.scenario]
  );

  // Auto-scroll to newest message
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [active?.messages.length, loading]);

  // Detect slash commands
  useEffect(() => {
    setShowSlash(input.startsWith("/"));
    setSlashIdx(0);
  }, [input]);

  const filteredSlash = useMemo(() => {
    if (!input.startsWith("/")) return [];
    const q = input.toLowerCase();
    return SLASH_COMMANDS.filter((c) => c.cmd.toLowerCase().startsWith(q));
  }, [input]);

  const updateActive = (mutator: (c: Conversation) => Conversation) => {
    setConversations((list) =>
      list.map((c) => (c.id === activeId ? mutator(c) : c))
    );
  };

  const setScenario = (scenario: string) => {
    updateActive((c) => ({
      ...c,
      scenario,
      title: SCENARIOS.find((s) => s.id === scenario)?.title ?? c.title,
      updatedAt: Date.now()
    }));
  };

  const setLevel = (level: Level) => {
    updateActive((c) => ({ ...c, level, updatedAt: Date.now() }));
  };

  const startNewConversation = () => {
    const fresh = newConversation(active?.scenario ?? "free", active?.level ?? "A1");
    setConversations((list) => [fresh, ...list]);
    setActiveId(fresh.id);
    setShowHistory(false);
  };

  const deleteConversation = (id: string) => {
    setConversations((list) => {
      const next = list.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = newConversation("free", (user?.level ?? "A1") as Level);
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
    toast.info("Чат удалён");
  };

  const send = async (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const text = (override ?? input).trim();
    if (!text || loading || !active) return;

    setShowSlash(false);

    const userMsg: ChatMessage = {
      id: "u_" + Date.now(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString()
    };

    updateActive((c) => ({
      ...c,
      messages: [...c.messages, userMsg],
      updatedAt: Date.now(),
      title: c.messages.length <= 1 ? text.slice(0, 40) : c.title
    }));
    setInput("");
    setLoading(true);

    try {
      const reply = await sendChatMessage(text, active.scenario, active.level);
      updateActive((c) => ({
        ...c,
        messages: [...c.messages, reply],
        updatedAt: Date.now()
      }));
      addXp(5);
      if (reply.correction) toast.success("AI исправил твоё сообщение");
      else toast.xp("+5 XP", "Спасибо за сообщение!");
    } catch {
      updateActive((c) => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: "e_" + Date.now(),
            role: "ai",
            content: "Entschuldigung, ich konnte nicht antworten. Versuch es nochmal.",
            createdAt: new Date().toISOString()
          }
        ],
        updatedAt: Date.now()
      }));
      toast.error("Ошибка соединения");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const speak = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.95;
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

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (showSlash && filteredSlash.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashIdx((i) => Math.min(filteredSlash.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Tab" || (e.key === "Enter" && filteredSlash.length > 0 && input === filteredSlash[slashIdx].cmd === false)) {
        e.preventDefault();
        const cmd = filteredSlash[slashIdx];
        setInput(cmd.cmd + (cmd.arg ? " " : ""));
        setShowSlash(false);
      }
    }
  };

  if (!active) return null;

  return (
    <PageShell className="pb-4 lg:pb-12">
      <div className="grid lg:grid-cols-[280px_1fr] gap-5 h-[calc(100vh-180px)] min-h-[560px]">
        {/* Sidebar */}
        <GlassCard
          className={`flex flex-col gap-3 overflow-hidden ${showHistory ? "fixed inset-x-3 top-24 bottom-24 z-30 lg:static" : "hidden lg:flex"}`}
          variant="strong"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" />
              Чат
            </h2>
            <button
              className="lg:hidden text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              onClick={() => setShowHistory(false)}
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button onClick={startNewConversation} className="btn-primary w-full">
            <Plus className="w-4 h-4" /> Новый чат
          </button>

          {/* Scenario */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-1 mb-2">
              Сценарий
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setScenario(s.id)}
                  className={`flex items-center gap-1.5 p-2 rounded-lg text-left transition text-xs ${
                    active.scenario === s.id
                      ? "bg-neon-gradient text-white shadow-glow"
                      : "hover:bg-white/60 dark:hover:bg-white/5"
                  }`}
                >
                  <span className="text-base">{s.emoji}</span>
                  <span className="font-medium truncate">{s.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Level */}
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-1 mb-2">
              Уровень
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`px-2 py-1.5 rounded-lg text-xs font-bold transition ${
                    active.level === l
                      ? "bg-neon-gradient text-white shadow-glow"
                      : "bg-white/60 dark:bg-white/5 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* History */}
          <div className="flex-1 overflow-y-auto -mx-2 px-2">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-1 mb-2 sticky top-0">
              История
            </div>
            <ul className="space-y-1">
              {conversations.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => {
                      setActiveId(c.id);
                      setShowHistory(false);
                    }}
                    className={`w-full flex items-center gap-2 p-2 rounded-lg text-left text-xs transition group ${
                      c.id === activeId
                        ? "bg-white/80 dark:bg-white/10"
                        : "hover:bg-white/50 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="text-base shrink-0">
                      {SCENARIOS.find((s) => s.id === c.scenario)?.emoji ?? "💬"}
                    </span>
                    <span className="flex-1 truncate font-medium">{c.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-rose-500 hover:text-rose-600 transition"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </GlassCard>

        {/* Chat */}
        <GlassCard variant="strong" className="flex flex-col p-0 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200/40 dark:border-white/5 flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="lg:hidden btn-ghost px-2 py-1.5"
              aria-label="History"
            >
              <History className="w-4 h-4" />
            </button>
            <span className="text-xl">{activeScenario.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{activeScenario.title}</div>
              <div className="text-xs text-slate-500 truncate">{activeScenario.description}</div>
            </div>
            <LevelBadge level={active.level} />
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            <AnimatePresence initial={false}>
              {active.messages.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "ai" && (
                    <div className="shrink-0 w-7 h-7 rounded-lg bg-neon-gradient flex items-center justify-center text-white shadow-glow">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className="max-w-[85%] sm:max-w-[80%] space-y-2">
                    {m.role === "ai" && m.correction && (
                      <div className="glass !p-3 text-sm bg-emerald-500/10 dark:bg-emerald-500/10 ring-1 ring-emerald-500/30">
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold mb-1 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Правильно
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
                      className={`relative group px-4 py-2.5 rounded-2xl text-sm ${
                        m.role === "user"
                          ? "bg-neon-gradient text-white rounded-tr-sm"
                          : "glass rounded-tl-sm"
                      }`}
                    >
                      {m.content}
                      {m.role === "ai" && (
                        <div className="flex items-center gap-1 mt-2 -mb-1">
                          <button
                            onClick={() => speak(m.content)}
                            className="text-slate-400 hover:text-brand-500 transition"
                            aria-label="Speak"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => copyText(m.content)}
                            className="text-slate-400 hover:text-brand-500 transition"
                            aria-label="Copy"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {m.role === "user" && (
                    <Avatar name={user?.username ?? "Du"} size="sm" />
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-end gap-2"
              >
                <div className="shrink-0 w-7 h-7 rounded-lg bg-neon-gradient flex items-center justify-center text-white shadow-glow">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="glass px-4 py-3 rounded-2xl rounded-tl-sm">
                  <TypingIndicator />
                </div>
              </motion.div>
            )}
          </div>

          {/* Suggested replies */}
          {!loading && suggestedReplies.length > 0 && (
            <div className="px-4 pb-2 pt-1 flex gap-2 overflow-x-auto">
              {suggestedReplies.map((s) => (
                <button
                  key={s}
                  onClick={() => send(undefined, s)}
                  className="shrink-0 chip hover:bg-white/90 dark:hover:bg-white/10 transition cursor-pointer"
                >
                  <Wand2 className="w-3 h-3 text-brand-500" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={send}
            className="relative p-3 sm:p-4 border-t border-slate-200/40 dark:border-white/5 flex items-center gap-2"
          >
            {/* Slash command popup */}
            <AnimatePresence>
              {showSlash && filteredSlash.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute bottom-[calc(100%+4px)] left-3 right-3 glass-strong p-2 max-h-60 overflow-y-auto"
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold px-2 py-1">
                    Slash-команды
                  </div>
                  {filteredSlash.map((c, i) => (
                    <button
                      key={c.cmd}
                      type="button"
                      onMouseEnter={() => setSlashIdx(i)}
                      onClick={() => {
                        setInput(c.cmd + (c.arg ? " " : ""));
                        setShowSlash(false);
                        inputRef.current?.focus();
                      }}
                      className={`w-full flex items-center gap-3 px-2 py-2 rounded-lg text-left text-sm transition ${
                        i === slashIdx
                          ? "bg-neon-gradient text-white"
                          : "hover:bg-white/60 dark:hover:bg-white/5"
                      }`}
                    >
                      <code className="font-mono font-semibold text-xs">{c.cmd}</code>
                      <span className="text-xs opacity-80 flex-1 truncate">{c.description}</span>
                      {c.arg && <span className="text-[10px] opacity-60">{c.arg}</span>}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <Link href="/speaking" className="btn-ghost px-3" title="Speaking mode">
              <Mic className="w-4 h-4" />
            </Link>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Schreib auf Deutsch… (или нажми /)"
              className="input flex-1"
              autoFocus
            />
            <button
              type="button"
              className="btn-ghost px-3"
              title="Подсказка"
              onClick={() =>
                setInput(
                  suggestedReplies[Math.floor(Math.random() * suggestedReplies.length)] ??
                    "Kannst du mir die Grammatik erklären?"
                )
              }
            >
              <Lightbulb className="w-4 h-4" />
            </button>
            <button
              type="submit"
              className="btn-primary px-4"
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </GlassCard>
      </div>
    </PageShell>
  );
}
