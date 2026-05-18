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
      {/* pb-24 reserves space for the floating mobile tabbar */}
      <main className={cn("max-w-7xl mx-auto px-4 py-8 pb-28 lg:pb-12", className)}>
        {children}
      </main>
    </div>
  );
}
