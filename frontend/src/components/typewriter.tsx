"use client";

import { useEffect, useState } from "react";

interface Props {
  words: string[];
  className?: string;
  /** Time per character (ms) */
  typeSpeed?: number;
  /** Time per character while deleting (ms) */
  deleteSpeed?: number;
  /** Pause after a word is fully typed (ms) */
  pause?: number;
}

/**
 * Subtle typewriter that swaps a serif word in the headline.
 * Caret matches body text color, not the accent — keeps it editorial.
 */
export function Typewriter({
  words,
  className,
  typeSpeed = 90,
  deleteSpeed = 45,
  pause = 1800
}: Props) {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"typing" | "pausing" | "deleting">("typing");

  useEffect(() => {
    const word = words[idx % words.length];

    if (phase === "typing") {
      if (text.length < word.length) {
        const t = setTimeout(() => setText(word.slice(0, text.length + 1)), typeSpeed);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setPhase("deleting"), pause);
      return () => clearTimeout(t);
    }

    if (phase === "deleting") {
      if (text.length > 0) {
        const t = setTimeout(() => setText(text.slice(0, -1)), deleteSpeed);
        return () => clearTimeout(t);
      }
      setIdx((i) => i + 1);
      setPhase("typing");
    }
  }, [text, phase, idx, words, typeSpeed, deleteSpeed, pause]);

  return (
    <span className={className}>
      {text}
      <span
        aria-hidden
        className="inline-block w-[2px] h-[0.85em] align-middle bg-marigold-500 ml-1 animate-blink"
      />
    </span>
  );
}
