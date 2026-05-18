export function TypingIndicator() {
  return (
    <span
      className="inline-flex items-center gap-1 text-ink-400 dark:text-ink-300"
      aria-label="AI is typing"
    >
      <span className="typing-dot" />
      <span className="typing-dot" />
      <span className="typing-dot" />
    </span>
  );
}
