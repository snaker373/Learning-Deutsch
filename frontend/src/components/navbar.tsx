"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/store";
import {
  LayoutDashboard,
  MessageCircle,
  BookOpen,
  Library,
  Mic,
  LineChart,
  Settings,
  LogOut,
  Flame
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/chat", label: "AI Chat", icon: MessageCircle },
  { href: "/lessons", label: "Lessons", icon: BookOpen },
  { href: "/vocabulary", label: "Vocabulary", icon: Library },
  { href: "/speaking", label: "Speaking", icon: Mic },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <div className="glass-strong max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-4">
        <Logo />

        <nav className="hidden lg:flex items-center gap-1 ml-6 overflow-x-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname?.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap",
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

        <div className="ml-auto flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-3 chip">
              <Flame className="w-4 h-4 text-amber-500" />
              <span className="font-semibold">{user.streak}</span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold">{user.xp} XP</span>
              <span className="text-slate-400">·</span>
              <span className="font-semibold neon-text">{user.level}</span>
            </div>
          )}
          <ThemeToggle />
          {user ? (
            <button
              onClick={handleLogout}
              className="btn-ghost"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <Link href="/login" className="btn-primary">
              Войти
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <div className="glass-strong max-w-7xl mx-auto mt-2 lg:hidden flex overflow-x-auto px-2 py-1.5 gap-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname?.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap",
                active
                  ? "bg-neon-gradient text-white"
                  : "text-slate-600 dark:text-slate-300"
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
