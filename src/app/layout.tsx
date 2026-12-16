import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono-family",
});

export const metadata: Metadata = {
  title: "Taskflow | Task Management",
  description: "A focused workspace for managing tasks.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jakarta.variable} ${mono.variable} font-sans`}>
        <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-control bg-brand-600 text-surface shadow-card" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5 9.5 17 19 7.5" />
                  <path d="M4 4h16v16H4z" opacity=".22" />
                </svg>
              </span>
              <span className="text-sm font-semibold tracking-tight text-ink-950 sm:text-base">Taskflow</span>
            </div>
            <Link
              href="/feedback"
              className="ml-auto rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
              Feedback
            </Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
