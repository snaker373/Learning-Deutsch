import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/toast";
import { CommandPaletteProvider } from "@/components/command-palette";
import { MobileTabbar } from "@/components/mobile-tabbar";
import { Aurora } from "@/components/aurora";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Learning Deutsch — AI German Tutor",
  description:
    "Learn German A1–C1 through live AI conversations, scenario dialogues, smart lessons, vocabulary SRS, and speaking practice.",
  keywords: [
    "german",
    "deutsch",
    "AI",
    "language learning",
    "A1",
    "B1",
    "C1",
    "Duolingo alternative"
  ]
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7ff" },
    { media: "(prefers-color-scheme: dark)", color: "#070b18" }
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <Aurora />
          <Toaster>
            <CommandPaletteProvider>
              {children}
              <MobileTabbar />
            </CommandPaletteProvider>
          </Toaster>
        </ThemeProvider>
      </body>
    </html>
  );
}
