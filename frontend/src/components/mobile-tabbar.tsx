"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageCircle,
  BookOpenCheck,
  Library,
  Trophy
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/dictionary", label: "Dict", icon: BookOpenCheck },
  { href: "/vocabulary", label: "Cards", icon: Library },
  { href: "/achievements", label: "Awards", icon: Trophy }
];

const HIDE_ON = ["/", "/login", "/register", "/onboarding"];

export function MobileTabbar() {
  const pathname = usePathname() ?? "/";
  if (HIDE_ON.some((p) => pathname === p)) return null;

  return (
    <nav
      className="lg:hidden fixed bottom-3 left-3 right-3 z-30 glass-strong px-2 py-1.5 flex items-center justify-around"
      aria-label="Mobile navigation"
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] font-semibold transition relative",
              active
                ? "text-white"
                : "text-slate-500 dark:text-slate-400"
            )}
          >
            {active && (
              <span className="absolute inset-0 bg-neon-gradient rounded-xl shadow-glow -z-10" />
            )}
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
