"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { deleteTask, getTasks, ApiRequestError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { Spinner } from "@/components/ui/Spinner";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

const LIMIT = 9;

function queryValue(value: string | null, fallback = "") { return value ?? fallback; }

export function TaskList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const status = queryValue(searchParams.get("status")) as TaskStatus | "";
  const priority = queryValue(searchParams.get("priority")) as TaskPriority | "";
  const search = queryValue(searchParams.get("search"));
  const [data, setData] = useState({ tasks: [] as Task[], page, limit: LIMIT, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState("");

  const setQuery = useCallback((changes: Record<string, string>) => {
    setLoading(true);
    setError("");
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key));
    router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ""}`);
  }, [pathname, router, searchParams]);

  const handleSearchChange = useCallback((value: string) => setQuery({ search: value, page: "1" }), [setQuery]);
  const handleStatusChange = useCallback((value: TaskStatus | "") => setQuery({ status: value, page: "1" }), [setQuery]);
  const handlePriorityChange = useCallback((value: TaskPriority | "") => setQuery({ priority: value, page: "1" }), [setQuery]);
  const clearFilters = useCallback(() => {
    setLoading(true);
    router.push(pathname);
  }, [pathname, router]);

  useEffect(() => {
    const controller = new AbortController();
    getTasks({ page, limit: LIMIT, status: status || undefined, priority: priority || undefined, search: search || undefined, signal: controller.signal })
      .then(setData)
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setError(requestError instanceof Error ? requestError.message : "Unable to load tasks.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, priority, retry, search, status]);

  const hasFilters = Boolean(search || status || priority);
  const empty = !loading && !error && data.tasks.length === 0;
  const filterKey = useMemo(() => [search, status, priority].filter(Boolean).join(" · "), [priority, search, status]);

  function handleDelete(task: Task) {
    setDeleteTarget(task);
    setFeedback("");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback(`“${deleteTarget.title}” was deleted.`);
      if (data.tasks.length === 1 && page > 1) setQuery({ page: String(page - 1) });
      else setRetry((value) => value + 1);
    } catch (requestError) {
      setFeedback(requestError instanceof ApiRequestError ? requestError.message : "Unable to delete this task.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">Workspace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Your tasks</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Keep priorities clear, move work forward, and stay on top of what is due next.</p>
        </div>
        <Link href="/tasks/new"><Button className="w-full sm:w-auto">+ Create task</Button></Link>
      </div>
      <TaskFilters key={search} search={search} status={status} priority={priority} onSearchChange={handleSearchChange} onStatusChange={handleStatusChange} onPriorityChange={handlePriorityChange} onClear={clearFilters} hasFilters={hasFilters} />
      {feedback && <div className={`rounded-xl border px-4 py-3 text-sm font-medium ${feedback.includes("deleted") ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`} role="status">{feedback}</div>}
      {loading && data.tasks.length === 0 && <div className="flex justify-center py-20"><Spinner label="Loading tasks…" /></div>}
      {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"><p className="font-semibold text-rose-800">We couldn’t load your tasks.</p><p className="mt-1 text-sm text-rose-700">{error}</p><Button className="mt-4" variant="secondary" onClick={() => { setLoading(true); setRetry((value) => value + 1); }}>Retry</Button></div>}
      {empty && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl text-indigo-600">✓</div><h2 className="mt-4 text-lg font-bold text-slate-950">No tasks found</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Try adjusting {filterKey ? "your filters" : "your view"}, or create a task to get started.</p>{hasFilters && <Button variant="secondary" className="mt-5" onClick={() => router.push(pathname)}>Clear filters</Button>}</div>}
      {data.tasks.length > 0 && <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>{data.tasks.map((task) => <TaskCard key={task.id} task={task} onDelete={handleDelete} />)}</div>}
      <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={(nextPage) => setQuery({ page: String(nextPage) })} />
      <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this task?" description={`This will permanently remove “${deleteTarget?.title ?? "this task"}”. This action cannot be undone.`} busy={deleting} onCancel={() => !deleting && setDeleteTarget(null)} onConfirm={confirmDelete} />
    </div>
  );
}
