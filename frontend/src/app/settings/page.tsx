"use client";

import { GlassCard } from "@/components/glass-card";
import { PageShell } from "@/components/page-shell";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { useTheme } from "@/components/theme-provider";
import { LEVELS } from "@/lib/mock-data";
import { Bell, Moon, Sun, User as UserIcon, LogOut, Trash2, Globe } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, setAuth, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const router = useRouter();

  const setLevel = (lvl: Level) => {
    if (!user) return;
    setAuth(localStorage.getItem("ld_token") ?? "demo", { ...user, level: lvl });
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <PageShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Настройки</h1>
        <p className="text-slate-600 dark:text-slate-300 mt-1">
          Профиль, тема, уведомления и язык интерфейса.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Profile */}
        <GlassCard>
          <div className="flex items-center gap-2 mb-4">
            <UserIcon className="w-5 h-5 text-brand-500" />
            <h2 className="font-semibold">Профиль</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-neon-gradient flex items-center justify-center text-white text-2xl font-bold shadow-glow">
              {(user?.username ?? "U")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-lg truncate">
                {user?.username ?? "Anonymer Lerner"}
              </div>
              <div className="text-sm text-slate-500 truncate">
                {user?.email ?? "guest@learning-deutsch.ai"}
              </div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <Stat label="XP" value={(user?.xp ?? 0).toLocaleString()} />
            <Stat label="Streak" value={`${user?.streak ?? 0} 🔥`} />
            <Stat label="Уровень" value={user?.level ?? "A1"} />
          </div>
        </GlassCard>

        {/* Level */}
        <GlassCard>
          <h2 className="font-semibold mb-4">Уровень языка</h2>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((l) => (
              <button
                key={l.code}
                onClick={() => setLevel(l.code)}
                className={`p-3 rounded-xl border-2 text-left transition ${
                  user?.level === l.code
                    ? "border-brand-500 bg-brand-500/10 shadow-glow"
                    : "border-slate-200 dark:border-white/10"
                }`}
              >
                <LevelBadge level={l.code} />
                <div className="text-xs font-semibold mt-2">{l.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{l.description}</div>
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Appearance */}
        <GlassCard>
          <h2 className="font-semibold mb-4">Внешний вид</h2>
          <Row
            icon={theme === "dark" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            label="Тема"
            description="Светлая или тёмная"
          >
            <button onClick={toggle} className="btn-ghost">
              {theme === "dark" ? "Тёмная" : "Светлая"}
            </button>
          </Row>
          <Row
            icon={<Globe className="w-4 h-4" />}
            label="Язык интерфейса"
            description="Сейчас: русский"
          >
            <button className="btn-ghost" disabled>
              RU
            </button>
          </Row>
          <Row
            icon={<Bell className="w-4 h-4" />}
            label="Уведомления"
            description="Напоминания о занятиях"
          >
            <Toggle defaultChecked />
          </Row>
        </GlassCard>

        {/* Account */}
        <GlassCard>
          <h2 className="font-semibold mb-4">Аккаунт</h2>
          <button onClick={handleLogout} className="btn-ghost w-full mb-3">
            <LogOut className="w-4 h-4" /> Выйти
          </button>
          <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-rose-500 border border-rose-500/30 hover:bg-rose-500/10 transition">
            <Trash2 className="w-4 h-4" /> Удалить аккаунт
          </button>
        </GlassCard>
      </div>
    </PageShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass p-3">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-bold mt-0.5">{value}</div>
    </div>
  );
}

function Row({
  icon,
  label,
  description,
  children
}: {
  icon: React.ReactNode;
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b last:border-0 border-slate-200/40 dark:border-white/5">
      <div className="w-9 h-9 rounded-lg bg-white/60 dark:bg-white/5 flex items-center justify-center text-brand-500">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-slate-500">{description}</div>
      </div>
      {children}
    </div>
  );
}

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer">
      <input type="checkbox" defaultChecked={defaultChecked} className="sr-only peer" />
      <div className="w-11 h-6 bg-slate-300 dark:bg-white/10 rounded-full peer peer-checked:bg-neon-gradient transition" />
      <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full transition peer-checked:translate-x-5" />
    </label>
  );
}
