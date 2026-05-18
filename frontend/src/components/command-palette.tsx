"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageCircle,
  BookOpen,
  BookOpenCheck,
  Library,
  LayoutGrid,
  Mic,
  LineChart,
  Settings,
  Trophy,
  GraduationCap,
  Headphones,
  Search,
  Sparkles,
  LogIn,
  UserPlus,
  Sun,
  Moon
} from "lucide-react";
import { useTheme } from "./theme-provider";

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "Навигация" | "Действия";
  run: () => void;
  keywords?: string;
}

interface PaletteCtx {
  open: boolean;
  setOpen: (v: boolean) => void;
  toggle: () => void;
}

const Ctx = createContext<PaletteCtx | null>(null);

export function useCommandPalette() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCommandPalette outside of provider");
  return c;
}

export function CommandPaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();
  const { theme, toggle: toggleTheme } = useTheme();

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const toggle = useCallback(() => setOpen((v) => !v), []);

  const commands: Command[] = useMemo(
    () => [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, group: "Навигация", run: () => router.push("/dashboard"), keywords: "main home stats" },
      { id: "chat", label: "AI Chat", icon: MessageCircle, group: "Навигация", run: () => router.push("/chat"), keywords: "ai talk speak gpt" },
      { id: "dictionary", label: "Dictionary", icon: BookOpenCheck, group: "Навигация", run: () => router.push("/dictionary"), keywords: "wörterbuch slovar slovari translate перевод" },
      { id: "dict-topics", label: "Темы словаря", icon: LayoutGrid, group: "Навигация", run: () => router.push("/dictionary/topics"), keywords: "topics categories темы категории" },
      { id: "lessons", label: "Lessons", icon: BookOpen, group: "Навигация", run: () => router.push("/lessons"), keywords: "course grammar vocab" },
      { id: "exams", label: "Экзамены", icon: GraduationCap, group: "Навигация", run: () => router.push("/exams"), keywords: "exam test telc dtz prüfung modeltest mock A2 B1 B2 C1" },
      { id: "vocab", label: "Vocabulary", icon: Library, group: "Навигация", run: () => router.push("/vocabulary"), keywords: "words flashcards srs" },
      { id: "speaking", label: "Speaking Practice", icon: Mic, group: "Навигация", run: () => router.push("/speaking"), keywords: "voice talk pronunciation" },
      { id: "listening", label: "Listening Practice", icon: Headphones, group: "Навигация", run: () => router.push("/listening"), keywords: "audio hear" },
      { id: "progress", label: "Progress", icon: LineChart, group: "Навигация", run: () => router.push("/progress"), keywords: "stats charts" },
      { id: "achievements", label: "Achievements", icon: Trophy, group: "Навигация", run: () => router.push("/achievements"), keywords: "badges trophies" },
      { id: "settings", label: "Settings", icon: Settings, group: "Навигация", run: () => router.push("/settings"), keywords: "profile theme" },
      { id: "onboarding", label: "Определить мой уровень", icon: Sparkles, group: "Действия", run: () => router.push("/onboarding"), keywords: "level test placement quiz" },
      {
        id: "theme",
        label: theme === "dark" ? "Включить светлую тему" : "Включить тёмную тему",
        icon: theme === "dark" ? Sun : Moon,
        group: "Действия",
        run: () => toggleTheme(),
        keywords: "theme dark light mode"
      },
      { id: "login", label: "Войти", icon: LogIn, group: "Действия", run: () => router.push("/login") },
      { id: "register", label: "Зарегистрироваться", icon: UserPlus, group: "Действия", run: () => router.push("/register") }
    ],
    [router, theme, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.keywords ?? "").toLowerCase().includes(q)
    );
  }, [commands, query]);

  // Global hotkey: Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "Escape" && open) {
        close();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, toggle, close]);

  // Reset active when filter changes
  useEffect(() => setActive(0), [query]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const cmd = filtered[active];
      if (cmd) {
        cmd.run();
        close();
      }
    }
  };

  // Group filtered for rendering
  const grouped = useMemo(() => {
    const out: Record<string, Command[]> = {};
    filtered.forEach((c) => {
      out[c.group] ??= [];
      out[c.group].push(c);
    });
    return out;
  }, [filtered]);

  return (
    <Ctx.Provider value={{ open, setOpen, toggle }}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-start justify-center pt-[15vh] px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.96, y: -10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: -10, opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl glass-strong overflow-hidden"
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200/40 dark:border-white/5">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onKey}
                  placeholder="Куда пойти или что сделать?"
                  className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
                />
                <kbd className="kbd">ESC</kbd>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {filtered.length === 0 && (
                  <div className="text-center text-sm text-slate-500 py-10">
                    Ничего не найдено
                  </div>
                )}
                {Object.entries(grouped).map(([group, items]) => (
                  <div key={group} className="mb-2">
                    <div className="text-[10px] uppercase tracking-wider text-slate-400 px-3 py-1.5 font-semibold">
                      {group}
                    </div>
                    {items.map((c) => {
                      const idxInFiltered = filtered.indexOf(c);
                      const isActive = idxInFiltered === active;
                      const Icon = c.icon;
                      return (
                        <button
                          key={c.id}
                          onMouseEnter={() => setActive(idxInFiltered)}
                          onClick={() => {
                            c.run();
                            close();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition ${
                            isActive
                              ? "bg-neon-gradient text-white shadow-glow"
                              : "text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/5"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="flex-1">{c.label}</span>
                          {isActive && <kbd className="kbd !bg-white/20 !text-white !border-white/20">↵</kbd>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200/40 dark:border-white/5 px-4 py-2 flex items-center gap-3 text-[11px] text-slate-500">
                <span className="flex items-center gap-1"><kbd className="kbd">↑</kbd><kbd className="kbd">↓</kbd> навигация</span>
                <span className="flex items-center gap-1"><kbd className="kbd">↵</kbd> выбрать</span>
                <span className="ml-auto flex items-center gap-1"><kbd className="kbd">⌘</kbd><kbd className="kbd">K</kbd></span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
