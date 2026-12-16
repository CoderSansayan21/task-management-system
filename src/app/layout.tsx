
import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/ui/Toast";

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

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${jakarta.variable} ${mono.variable} font-sans`}
      >
        <ToastProvider>
          <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/85 backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <span
                  className="flex size-9 items-center justify-center rounded-control bg-brand-600 text-surface shadow-card"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="size-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12.5 9.5 17 19 7.5" />
                    <path d="M4 4h16v16H4z" opacity=".22" />
                  </svg>
                </span>

                <span className="text-sm font-semibold tracking-tight text-ink-950 sm:text-base">
                  Taskflow
                </span>
              </div>

              <Link
                href="/feedback"
                className="ml-auto inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-sm font-medium text-indigo-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-600 hover:bg-indigo-600 hover:text-white hover:shadow-md"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 7.7 7.7 0 0 1-3.2-.7L5 20l1.7-3.2A7.5 7.5 0 1 1 20 11.5Z" />
                  <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
                </svg>
                Feedback
              </Link>
            </div>
          </header>

          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
