"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageCircle,
  BookOpenCheck,
  GraduationCap,
  Library,
  Trophy
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard",    label: "Главная",  icon: LayoutDashboard },
  { href: "/chat",         label: "Чат",      icon: MessageCircle },
  { href: "/exams",        label: "Экзамены", icon: GraduationCap },
  { href: "/dictionary",   label: "Словарь",  icon: BookOpenCheck },
  { href: "/achievements", label: "Награды",  icon: Trophy }
];

const HIDE_ON = ["/", "/login", "/register", "/onboarding"];

// During an exam attempt the tabbar would distract from the timer and
// invite accidental tap-outs, so we hide it on /exams/{id}/take.
// /exams, /exams/{id}, and /exams/result/{id} keep it.
const EXAM_TAKE_RE = /^\/exams\/[^/]+\/take(\/|$)/;

/**
 * Editorial mobile tabbar: flat, top-bordered strip pinned to the bottom.
 * Active tab indicated by a marigold rule above the icon.
 */
export function MobileTabbar() {
  const pathname = usePathname() ?? "/";
  if (HIDE_ON.some((p) => pathname === p)) return null;
  if (EXAM_TAKE_RE.test(pathname)) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-30
                 bg-paper-50/95 dark:bg-ink-900/95 backdrop-blur
                 border-t border-ink-900/10 dark:border-white/8
                 px-2 py-1.5 flex items-center justify-around"
      aria-label="Mobile navigation"
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium relative",
              active ? "text-marigold-500" : "text-ink-500 dark:text-ink-300"
            )}
          >
            {active && (
              <span
                aria-hidden
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-[2px] rounded-full bg-marigold-500"
              />
            )}
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
