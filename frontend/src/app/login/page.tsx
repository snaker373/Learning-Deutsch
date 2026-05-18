"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth, type Level } from "@/lib/store";
import { login } from "@/lib/api";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuth((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(email, password);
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
      {/* ============== Left: form ============== */}
      <div className="flex flex-col">
        <header className="px-6 py-5 flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>

        <main className="flex-1 flex items-center justify-center px-6 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <span className="label-eyebrow">Вход</span>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Добро <span className="italic text-marigold-500">пожаловать</span>
              <br />
              обратно.
            </h1>
            <p className="mt-3 text-ink-600 dark:text-ink-200">
              Продолжай учить немецкий с AI.
            </p>

            <form onSubmit={submit} className="mt-10 space-y-5">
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

              <Field label="Пароль" icon={<Lock className="w-4 h-4" />}>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="input pl-10"
                />
              </Field>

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
                    Войти <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-8 text-sm text-ink-500 dark:text-ink-300 text-center">
              Нет аккаунта?{" "}
              <Link href="/register" className="btn-link text-sm">
                Зарегистрироваться
              </Link>
            </p>
          </motion.div>
        </main>
      </div>

      {/* ============== Right: editorial pull-quote (hidden on mobile) ============== */}
      <aside className="hidden lg:flex relative bg-marigold-500 text-white p-12 flex-col justify-between overflow-hidden">
        <div className="absolute inset-0 bg-noise opacity-30 mix-blend-overlay" aria-hidden />

        <Logo compact className="relative" />

        <div className="relative max-w-lg">
          <span className="font-display text-[120px] leading-none opacity-30 select-none" aria-hidden>
            ”
          </span>
          <blockquote className="font-display text-3xl xl:text-4xl font-medium leading-tight -mt-8">
            Раньше боялся говорить. AI не критикует — и я наконец-то открыл рот по-немецки.
          </blockquote>
          <div className="mt-6 text-sm font-semibold tracking-widest uppercase">
            — Tom · A2 Lerner
          </div>
        </div>

        <div className="relative grid grid-cols-3 gap-4 text-sm font-semibold">
          {[
            { n: "12K+", t: "учеников" },
            { n: "3.4M", t: "сообщений с AI" },
            { n: "87",   t: "стран" }
          ].map((s) => (
            <div key={s.t}>
              <div className="font-display text-3xl">{s.n}</div>
              <div className="text-white/70 uppercase text-[11px] tracking-widest mt-1">{s.t}</div>
            </div>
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
