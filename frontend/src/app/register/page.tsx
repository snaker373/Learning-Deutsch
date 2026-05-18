"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LevelBadge } from "@/components/level-badge";
import { useAuth, type Level } from "@/lib/store";
import { register } from "@/lib/api";
import { LEVELS } from "@/lib/mock-data";
import { Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";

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
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <GlassCard variant="strong" glow className="p-8">
            <h1 className="text-2xl font-bold text-center">
              Создай <span className="neon-text">аккаунт</span>
            </h1>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-1">
              30 секунд — и ты говоришь с AI на немецком
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Имя</span>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      placeholder="Anna"
                      className="input pl-10"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</span>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="du@example.com"
                      className="input pl-10"
                    />
                  </div>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Пароль</span>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="минимум 6 символов"
                    className="input pl-10"
                  />
                </div>
              </label>

              <div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Твой уровень
                </span>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {LEVELS.map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => setLevel(l.code)}
                      className={`p-3 rounded-xl border text-left transition ${
                        level === l.code
                          ? "border-brand-500 bg-brand-500/10 shadow-glow"
                          : "border-slate-200 dark:border-white/10 hover:border-brand-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <LevelBadge level={l.code} />
                      </div>
                      <div className="text-xs font-semibold mt-2">{l.title}</div>
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Не знаешь уровень? AI определит его в первом разговоре.
                </p>
              </div>

              {error && (
                <div className="text-sm text-rose-500 bg-rose-500/10 px-3 py-2 rounded-lg">
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Создать аккаунт <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
              Уже есть аккаунт?{" "}
              <Link href="/login" className="neon-text font-semibold">
                Войти
              </Link>
            </p>
          </GlassCard>
        </motion.div>
      </main>
    </div>
  );
}
