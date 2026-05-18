"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/glass-card";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowRight, Home, MessageCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="px-6 py-5 flex items-center justify-between max-w-7xl mx-auto w-full">
        <Logo />
        <ThemeToggle />
      </header>

      <main className="flex-1 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-lg"
        >
          <GlassCard variant="strong" glow className="text-center p-10 relative overflow-hidden">
            <div className="absolute -inset-10 bg-neon-gradient opacity-15 blur-3xl pointer-events-none" />
            <div className="relative">
              <div
                className="text-[8rem] sm:text-[10rem] font-black leading-none neon-text animate-float"
                aria-hidden
              >
                404
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold mt-2">
                Страница <span className="neon-text">не найдена</span>
              </h1>
              <p className="mt-3 text-slate-600 dark:text-slate-300 max-w-sm mx-auto">
                Кажется, эта страница ушла учить немецкий и пока не вернулась.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/" className="btn-primary text-base px-6 py-3">
                  <Home className="w-4 h-4" /> На главную
                </Link>
                <Link href="/chat" className="btn-ghost text-base px-6 py-3">
                  <MessageCircle className="w-4 h-4" />
                  Поговорить с AI
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <p className="mt-6 text-xs text-slate-500 italic">
                <i>„Wer nichts verändert, wird auch nichts ändern.“</i>
              </p>
            </div>
          </GlassCard>
        </motion.div>
      </main>
    </div>
  );
}
