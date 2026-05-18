"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info, X, Sparkles } from "lucide-react";

type ToastVariant = "success" | "error" | "info" | "xp";
interface Toast {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastCtx {
  toast: (t: Omit<Toast, "id" | "variant"> & { variant?: ToastVariant }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  xp: (title: string, description?: string) => void;
}

const Ctx = createContext<ToastCtx | null>(null);

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used inside <Toaster />");
  return ctx;
}

export function Toaster({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (title: string, description: string | undefined, variant: ToastVariant) => {
      const id = Date.now() + Math.random();
      setToasts((ts) => [...ts, { id, title, description, variant }]);
      setTimeout(() => remove(id), 4000);
    },
    [remove]
  );

  const api: ToastCtx = {
    toast: ({ title, description, variant = "info" }) => push(title, description, variant),
    success: (t, d) => push(t, d, "success"),
    error: (t, d) => push(t, d, "error"),
    info: (t, d) => push(t, d, "info"),
    xp: (t, d) => push(t, d, "xp")
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-96 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onClose={() => remove(t.id)} />
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const config = {
    success: { icon: <CheckCircle2 className="w-4 h-4 text-moss" />,    bar: "bg-moss" },
    error:   { icon: <AlertTriangle className="w-4 h-4 text-rust" />,   bar: "bg-rust" },
    info:    { icon: <Info className="w-4 h-4 text-marigold-500" />,    bar: "bg-marigold-500" },
    xp:      { icon: <Sparkles className="w-4 h-4 text-marigold-500" />, bar: "bg-marigold-500" }
  }[toast.variant];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 360, damping: 30 }}
      className="relative pl-4 pr-3 py-3 flex items-start gap-3 surface !p-3 pointer-events-auto overflow-hidden"
    >
      <span aria-hidden className={`absolute left-0 top-0 bottom-0 w-[3px] ${config.bar}`} />
      <span className="shrink-0 mt-0.5 ml-1">{config.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold leading-tight">{toast.title}</div>
        {toast.description && (
          <div className="text-xs text-ink-500 dark:text-ink-300 mt-0.5">
            {toast.description}
          </div>
        )}
      </div>
      <button
        onClick={onClose}
        className="text-ink-400 hover:text-ink-700 dark:hover:text-paper-50 transition shrink-0"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
