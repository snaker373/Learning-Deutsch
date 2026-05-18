import { Navbar } from "./navbar";
import { cn } from "@/lib/utils";

export function PageShell({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main
        className={cn(
          "max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 pb-28 lg:pb-16",
          className
        )}
      >
        {children}
      </main>
    </div>
  );
}
