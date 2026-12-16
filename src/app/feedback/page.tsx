
import type { Metadata } from "next";
import Link from "next/link";
import FeedbackForm from "@/components/feedback/FeedbackForm";

export const metadata: Metadata = { title: "Send feedback" };

export default function FeedbackPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-2xl">
        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-600">
            Taskflow
          </p>

          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">
            Send feedback
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-ink-600 sm:text-base">
            Tell us what you think about the Task Manager. We read every message.
          </p>
        </div>

        <div className="mt-8">
          <FeedbackForm />
        </div>

        <div className="mt-6">
          <Link
            href="/tasks"
            className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <svg
              viewBox="0 0 20 20"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15.5 10H4.5M9 4.5 3.5 10 9 15.5" />
            </svg>
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
