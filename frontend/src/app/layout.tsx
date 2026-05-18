import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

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

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
