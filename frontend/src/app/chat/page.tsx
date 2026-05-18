"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
import { cn } from "@/lib/utils";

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
          "Hallo! Ich bin dein KI-Tutor. Wir können auf Deutsch reden — keine Angst vor Fehlern. Ich korrigiere und erkläre alles.",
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

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [active?.messages.length, loading]);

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
      } else if (e.key === "Tab") {
        e.preventDefault();
        const cmd = filteredSlash[slashIdx];
        setInput(cmd.cmd + (cmd.arg ? " " : ""));
        setShowSlash(false);
      }
    }
  };

  if (!active) return null;

  return (
    <PageShell className="!py-6">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6 h-[calc(100vh-160px)] min-h-[560px]">
        {/* ========== Sidebar ========== */}
        <aside
          className={cn(
            "flex flex-col gap-5 overflow-hidden",
            showHistory ? "fixed inset-x-3 top-20 bottom-20 z-30 surface !p-5 lg:static lg:bg-transparent lg:border-0 lg:shadow-none lg:!p-0" : "hidden lg:flex"
          )}
        >
          <div className="flex items-center justify-between lg:hidden">
            <span className="label-eyebrow">Чаты</span>
            <button
              onClick={() => setShowHistory(false)}
              aria-label="Close"
              className="text-ink-400 hover:text-ink-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button onClick={startNewConversation} className="btn-primary w-full">
            <Plus className="w-4 h-4" /> Новый чат
          </button>

          {/* Scenario */}
          <div>
            <span className="label-eyebrow">Сценарий</span>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setScenario(s.id)}
                  className={cn(
                    "flex items-center gap-1.5 p-2 rounded-md text-left text-xs transition border",
                    active.scenario === s.id
                      ? "border-marigold-500 bg-marigold-500/8 text-ink-800 dark:text-paper-50"
                      : "border-transparent hover:border-ink-900/10 dark:hover:border-white/10"
                  )}
                >
                  <span aria-hidden>{s.emoji}</span>
                  <span className="font-medium truncate">{s.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Level */}
          <div>
            <span className="label-eyebrow">Уровень</span>
            <div className="mt-2 grid grid-cols-3 gap-1">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={cn(
                    "px-2 py-1.5 rounded-md text-xs font-bold tracking-wider transition border",
                    active.level === l
                      ? "border-marigold-500 bg-marigold-500 text-white"
                      : "border-ink-900/10 dark:border-white/10 hover:border-marigold-500/40"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* History */}
          <div className="flex-1 overflow-y-auto -mx-1 px-1 pt-2 border-t border-ink-900/10 dark:border-white/8">
            <span className="label-eyebrow">История</span>
            <ul className="mt-2 space-y-0.5">
              {conversations.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => {
                      setActiveId(c.id);
                      setShowHistory(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left text-xs transition group",
                      c.id === activeId
                        ? "bg-paper-100 dark:bg-ink-700 text-ink-800 dark:text-paper-50"
                        : "hover:bg-paper-100/60 dark:hover:bg-ink-700/60 text-ink-600 dark:text-ink-200"
                    )}
                  >
                    <span aria-hidden className="shrink-0 text-base">
                      {SCENARIOS.find((s) => s.id === c.scenario)?.emoji ?? "💬"}
                    </span>
                    <span className="flex-1 truncate font-medium">{c.title}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-ink-400 hover:text-rust transition"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* ========== Chat surface ========== */}
        <article className="flex flex-col surface !p-0 overflow-hidden">
          {/* Header */}
          <header className="px-5 py-4 border-b border-ink-900/10 dark:border-white/8 flex items-center gap-3">
            <button
              onClick={() => setShowHistory(true)}
              className="lg:hidden btn-ghost !px-2.5 !py-1.5"
              aria-label="History"
            >
              <History className="w-4 h-4" />
            </button>
            <span className="text-2xl" aria-hidden>{activeScenario.emoji}</span>
            <div className="flex-1 min-w-0">
              <div className="font-display font-semibold leading-tight truncate">
                {activeScenario.title}
              </div>
              <div className="text-[12px] text-ink-500 dark:text-ink-300 truncate">
                {activeScenario.description}
              </div>
            </div>
            <LevelBadge level={active.level} />
          </header>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
            <AnimatePresence initial={false}>
              {active.messages.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "ai" && (
                    <div
                      aria-hidden
                      className="shrink-0 w-7 h-7 rounded-md bg-marigold-500 text-white flex items-center justify-center"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div className="max-w-[88%] sm:max-w-[80%] space-y-2">
                    {m.role === "ai" && m.correction && (
                      <div className="bg-paper-100 dark:bg-ink-700 border-l-2 border-moss rounded-r-md px-3 py-2.5 text-sm">
                        <div className="flex items-center gap-1.5 text-moss font-semibold mb-1 text-[11px] uppercase tracking-widest">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Правильно
                        </div>
                        <div className="font-serif text-ink-900 dark:text-paper-50">
                          {m.correction}
                        </div>
                        {m.explanation && (
                          <div className="mt-2 pt-2 border-t border-ink-900/10 dark:border-white/8 text-xs text-ink-500 dark:text-ink-300 whitespace-pre-line">
                            {m.explanation}
                          </div>
                        )}
                      </div>
                    )}
                    <div
                      className={cn(
                        "relative group px-3.5 py-2 rounded-md text-sm",
                        m.role === "user"
                          ? "bg-marigold-500 text-white rounded-tr-sm font-medium"
                          : "bg-paper-100 dark:bg-ink-700 rounded-tl-sm"
                      )}
                    >
                      {m.content}
                      {m.role === "ai" && (
                        <div className="flex items-center gap-2 mt-1.5 -mb-0.5">
                          <button
                            onClick={() => speak(m.content)}
                            className="text-ink-400 hover:text-marigold-500 transition"
                            aria-label="Speak"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => copyText(m.content)}
                            className="text-ink-400 hover:text-marigold-500 transition"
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
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-end gap-3"
              >
                <div className="shrink-0 w-7 h-7 rounded-md bg-marigold-500 text-white flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="bg-paper-100 dark:bg-ink-700 px-3.5 py-2.5 rounded-md rounded-tl-sm">
                  <TypingIndicator />
                </div>
              </motion.div>
            )}
          </div>

          {/* Suggestions */}
          {!loading && suggestedReplies.length > 0 && (
            <div className="px-4 sm:px-6 py-2 flex gap-2 overflow-x-auto border-t border-ink-900/10 dark:border-white/8">
              {suggestedReplies.map((s) => (
                <button
                  key={s}
                  onClick={() => send(undefined, s)}
                  className="shrink-0 chip hover:border-marigold-500 hover:text-marigold-500 cursor-pointer transition"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={send}
            className="relative px-3 sm:px-4 py-3 border-t border-ink-900/10 dark:border-white/8 flex items-center gap-2"
          >
            <AnimatePresence>
              {showSlash && filteredSlash.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="absolute bottom-[calc(100%+4px)] left-3 right-3 surface !p-2 max-h-60 overflow-y-auto"
                >
                  <span className="label-eyebrow px-2 py-1 block">
                    Slash-команды
                  </span>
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
                      className={cn(
                        "w-full flex items-center gap-3 px-2 py-2 rounded-md text-left text-sm transition",
                        i === slashIdx
                          ? "bg-marigold-500 text-white"
                          : "hover:bg-paper-100 dark:hover:bg-ink-700"
                      )}
                    >
                      <code className="font-mono font-semibold text-xs">{c.cmd}</code>
                      <span className="text-xs opacity-80 flex-1 truncate">{c.description}</span>
                      {c.arg && <span className="text-[10px] opacity-60 font-mono">{c.arg}</span>}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            <Link href="/speaking" className="btn-ghost !px-2.5 !py-2.5" title="Голосовой режим">
              <Mic className="w-4 h-4" />
            </Link>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Schreib auf Deutsch… (или /)"
              className="input flex-1"
              autoFocus
            />
            <button
              type="button"
              className="btn-ghost !px-2.5 !py-2.5"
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
              className="btn-primary !px-3.5 !py-2.5"
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </article>
      </div>
    </PageShell>
  );
}
