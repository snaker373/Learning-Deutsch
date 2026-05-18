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
  GraduationCap,
  LogOut,
  Flame,
  Search
} from "lucide-react";

const NAV = [
  { href: "/dashboard",    label: "Главная",    icon: LayoutDashboard },
  { href: "/chat",         label: "Чат",        icon: MessageCircle },
  { href: "/dictionary",   label: "Словарь",    icon: BookOpenCheck },
  { href: "/lessons",      label: "Уроки",      icon: BookOpen },
  { href: "/exams",        label: "Экзамены",   icon: GraduationCap },
  { href: "/vocabulary",   label: "Карточки",   icon: Library },
  { href: "/speaking",     label: "Речь",       icon: Mic },
  { href: "/listening",    label: "Аудио",      icon: Headphones },
  { href: "/progress",     label: "Прогресс",   icon: LineChart },
  { href: "/achievements", label: "Награды",    icon: Trophy }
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
    <header
      className="sticky top-0 z-40 backdrop-blur-md
                 bg-paper-50/80 dark:bg-ink-900/80
                 border-b border-ink-900/10 dark:border-white/8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">
        <Logo />

        {/* Desktop nav: editorial underline links */}
        <nav className="hidden lg:flex items-center gap-5 ml-2 flex-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn("nav-link inline-flex items-center gap-1.5 text-[13px]", active && "is-active")}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right cluster */}
        <div className="ml-auto flex items-center gap-2">
          {/* Cmd+K trigger */}
          <button
            onClick={openPalette}
            className="hidden md:inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-md
                       text-xs text-ink-500 dark:text-ink-300
                       border border-ink-900/10 dark:border-white/10
                       hover:text-ink-800 dark:hover:text-paper-100
                       transition-colors"
            aria-label="Open command palette"
            title="Команды"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Поиск</span>
            <span className="ml-2 flex items-center gap-0.5">
              <kbd className="kbd">{cmdKey}</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </button>

          {/* User stats inline */}
          {user && (
            <div className="hidden sm:flex items-center gap-3 text-[12px]">
              <span className="inline-flex items-center gap-1 text-ink-600 dark:text-ink-200">
                <Flame className="w-3.5 h-3.5 text-marigold-500" />
                <span className="font-mono tabular-nums font-semibold">{user.streak}</span>
              </span>
              <span className="font-mono tabular-nums font-semibold text-ink-600 dark:text-ink-200">
                {user.xp.toLocaleString()}
                <span className="text-ink-400 ml-0.5 text-[10px]">XP</span>
              </span>
              <span className="font-display font-semibold text-marigold-500 text-[13px]">
                {user.level}
              </span>
            </div>
          )}

          <ThemeToggle />

          {user ? (
            <>
              <Link href="/settings" aria-label="Профиль" className="hidden md:block">
                <Avatar name={user.username} size="sm" />
              </Link>
              <button
                onClick={handleLogout}
                className="btn-ghost !px-2.5 !py-1.5"
                aria-label="Выйти"
                title="Выйти"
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
