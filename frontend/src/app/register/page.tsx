"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { register } from "@/lib/api";
import { LEVELS } from "@/lib/mock-data";
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [level, setLevel] = useState<Level>("A1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await register(email, username, password, level);
      setAuth(res.token, { ...res.user, level: res.user.level as Level });
      router.push("/dashboard");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="flex flex-col">
        <header className="px-6 py-5 flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>

        <main className="flex-1 flex items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <span className="label-eyebrow">Регистрация</span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Привет<span className="italic text-marigold-500">.</span>
              <br />
              30 секунд — и поехали.
            </h1>

            <form onSubmit={submit} className="mt-10 space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Имя" icon={<User className="w-4 h-4" />}>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Anna"
                    className="input pl-10"
                  />
                </Field>

                <Field label="Email" icon={<Mail className="w-4 h-4" />}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="du@example.com"
                    className="input pl-10"
                  />
                </Field>
              </div>

              <Field label="Пароль" icon={<Lock className="w-4 h-4" />}>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="минимум 6 символов"
                  className="input pl-10"
                />
              </Field>

              <div>
                <span className="label-eyebrow">Твой уровень</span>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {LEVELS.map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => setLevel(l.code)}
                      className={cn(
                        "p-3 rounded-md border text-left transition",
                        level === l.code
                          ? "border-marigold-500 bg-marigold-500/8"
                          : "border-ink-900/10 dark:border-white/10 hover:border-marigold-500/40"
                      )}
                    >
                      <LevelBadge level={l.code} />
                      <div className="text-xs font-semibold mt-2">{l.title}</div>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[12px] text-ink-500 dark:text-ink-300">
                  Не знаешь уровень? AI определит его в первом разговоре —{" "}
                  <Link href="/onboarding" className="btn-link !text-[12px]">
                    пройти тест
                  </Link>
                  .
                </p>
              </div>

              {error && (
                <div className="text-sm text-rust bg-rust/10 px-3 py-2 rounded-md border border-rust/20">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary w-full !py-3 text-base"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Создать аккаунт <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-sm text-ink-500 dark:text-ink-300 text-center">
              Уже есть аккаунт?{" "}
              <Link href="/login" className="btn-link text-sm">
                Войти
              </Link>
            </p>
          </motion.div>
        </main>
      </div>

      <aside className="hidden lg:flex relative bg-ink-900 text-paper-50 p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 bg-noise opacity-20" aria-hidden />

        <Logo compact className="relative" />

        <div className="relative max-w-lg">
          <span className="label-eyebrow !text-marigold-500">Что внутри</span>
          <h2 className="mt-3 font-display text-4xl xl:text-5xl font-semibold leading-[1.05]">
            Чат с AI, словарь на 700+ слов, голосовая практика, уроки A1–C1.
          </h2>
          <p className="mt-5 text-paper-200 leading-relaxed">
            Без рекламы. Без карты. Полный доступ ко всем функциям сразу после
            регистрации.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-2">
          {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
            <span
              key={l}
              className="px-3 py-1.5 rounded-md border border-white/15 font-display font-semibold text-sm"
            >
              {l}
            </span>
          ))}
        </div>
      </aside>
    </div>
  );
}

function Field({
  label,
  icon,
  children
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="label-eyebrow">{label}</span>
      <div className="relative mt-1.5">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
          {icon}
        </span>
        {children}
      </div>
    </label>
  );
}
