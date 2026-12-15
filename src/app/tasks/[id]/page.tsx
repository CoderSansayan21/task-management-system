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
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">← Back to tasks</Link>
        {loading && <div className="flex justify-center py-24"><Spinner label="Loading task…" /></div>}
        {!loading && error === "not-found" && <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-bold text-slate-950">Task not found</h1><p className="mt-2 text-sm text-slate-600">This task may have been deleted or the link may be incorrect.</p><Link href="/tasks" className="mt-6 inline-flex min-h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">Return to tasks</Link></div>}
        {!loading && error && error !== "not-found" && <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-medium text-rose-700" role="alert">{error}</div>}
        {!loading && task && <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 sm:p-8"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">Edit task</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Update your task</h1><p className="mt-2 text-sm leading-6 text-slate-600">Keep the details current so your next action stays obvious.</p><div className="mt-8"><TaskForm mode="edit" task={task} /></div></div>}
      </div>
    </main>
  );
}
