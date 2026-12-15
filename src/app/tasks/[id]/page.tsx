"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ApiRequestError, getTask } from "@/lib/api";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Spinner } from "@/components/ui/Spinner";
import type { Task } from "@/types/task";

export default function EditTaskPage() {
  const params = useParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getTask(params.id, controller.signal)
      .then(setTask)
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setError(requestError instanceof ApiRequestError && requestError.status === 404 ? "not-found" : requestError instanceof Error ? requestError.message : "Unable to load this task.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [params.id]);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-transparent">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/tasks" className="text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">← Back to tasks</Link>
        {loading && <div className="flex justify-center py-24"><Spinner label="Loading task…" /></div>}
        {!loading && error === "not-found" && <div className="animate-fade-in-up mt-8 rounded-[1.5rem] border border-white/70 bg-white/75 p-8 text-center shadow-2xl shadow-indigo-900/10 backdrop-blur-xl"><h1 className="font-display text-2xl font-bold text-ink-950">Task not found</h1><p className="mt-2 text-sm text-ink-600">This task may have been deleted or the link may be incorrect.</p><Link href="/tasks" className="mt-6 inline-flex min-h-10 items-center rounded-control bg-gradient-to-r from-brand-600 to-violet-600 px-4 text-sm font-semibold text-surface shadow-lg shadow-brand-600/20 transition-colors hover:from-brand-700 hover:to-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">Return to tasks</Link></div>}
        {!loading && error && error !== "not-found" && <div className="animate-slide-in mt-8 rounded-card border border-danger-600/20 bg-danger-50 p-6 text-center text-sm font-medium text-danger-700" role="alert">{error}</div>}
        {!loading && task && <div className="animate-fade-in-up relative mt-8 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/75 p-5 shadow-2xl shadow-indigo-900/10 backdrop-blur-xl sm:p-8"><div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-violet-200/50 blur-3xl" /><div className="relative"><p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-600">Edit task</p><h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950">Update your task</h1><p className="mt-3 text-sm leading-6 text-ink-600">Keep the details current so your next action stays obvious.</p><div className="mt-8"><TaskForm mode="edit" task={task} /></div></div></div>}
      </div>
    </main>
  );
}
