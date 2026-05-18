"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Avatar } from "./avatar";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/store";
import { useCommandPalette } from "./command-palette";
import {
  LayoutDashboard,
  MessageCircle,
  BookOpen,
  BookOpenCheck,
  Library,
  Mic,
  Headphones,
  LineChart,
  Trophy,
  Settings,
  LogOut,
  Flame,
  Search
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Chat", icon: MessageCircle },
  { href: "/dictionary", label: "Dictionary", icon: BookOpenCheck },
  { href: "/lessons", label: "Lessons", icon: BookOpen },
  { href: "/vocabulary", label: "Vocab", icon: Library },
  { href: "/speaking", label: "Speaking", icon: Mic },
  { href: "/listening", label: "Listening", icon: Headphones },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/achievements", label: "Awards", icon: Trophy }
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { toggle: openPalette } = useCommandPalette();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const cmdKey =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)
      ? "⌘"
      : "Ctrl";

  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <div className="glass-strong max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3">
        <Logo />

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1 ml-4 flex-1 overflow-x-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap",
                  active
                    ? "bg-neon-gradient text-white shadow-glow"
                    : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/* Cmd+K */}
          <button
            onClick={openPalette}
            className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium
                       text-slate-500 dark:text-slate-400
                       bg-white/50 dark:bg-white/[0.04]
                       border border-slate-200 dark:border-white/10
                       hover:text-slate-800 dark:hover:text-slate-100 transition"
            aria-label="Open command palette"
            title="Command palette"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Поиск…</span>
            <kbd className="kbd">{cmdKey}</kbd>
            <kbd className="kbd">K</kbd>
          </button>

          {user && (
            <div className="hidden sm:flex items-center gap-2 chip">
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-semibold">{user.streak}</span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold">{user.xp.toLocaleString()}</span>
              <span className="text-slate-400 text-[10px]">XP</span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold neon-text">{user.level}</span>
            </div>
          )}

          <ThemeToggle />

          {user ? (
            <>
              <Link href="/settings" aria-label="Profile" className="hidden md:block">
                <Avatar name={user.username} size="sm" />
              </Link>
              <button
                onClick={handleLogout}
                className="btn-ghost px-3"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-primary text-sm">
              Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
