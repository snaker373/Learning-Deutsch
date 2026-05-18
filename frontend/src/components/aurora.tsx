"use client";

/**
 * Animated aurora-style background blobs + grid overlay.
 * Fixed-position, behind everything (-z-10).
 */
export function Aurora() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      {/* Grid overlay */}
      <div
        className="absolute inset-0 bg-grid-light dark:bg-grid-dark bg-grid"
        style={{
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)"
        }}
      />
      {/* Animated blobs */}
      <div
        className="aurora-blob animate-aurora-1"
        style={{
          top: "-10%",
          left: "-5%",
          width: "40rem",
          height: "40rem",
          background:
            "radial-gradient(circle, rgba(99,102,241,0.55), transparent 70%)"
        }}
      />
      <div
        className="aurora-blob animate-aurora-2"
        style={{
          top: "10%",
          right: "-10%",
          width: "45rem",
          height: "45rem",
          background:
            "radial-gradient(circle, rgba(168,85,247,0.5), transparent 70%)"
        }}
      />
      <div
        className="aurora-blob animate-aurora-3"
        style={{
          bottom: "-15%",
          left: "20%",
          width: "50rem",
          height: "50rem",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.35), transparent 70%)"
        }}
      />
    </div>
  );
}
