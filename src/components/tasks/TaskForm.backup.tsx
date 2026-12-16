
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { deleteTask, getTasks } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { useToast } from "@/components/ui/Toast";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

const LIMIT = 9;

const statusMeta = [
  { key: "TODO", label: "To Do", color: "#64748b", soft: "bg-slate-100 text-slate-700" },
  { key: "IN_PROGRESS", label: "In Progress", color: "#3b82f6", soft: "bg-blue-50 text-blue-700" },
  { key: "COMPLETED", label: "Completed", color: "#10b981", soft: "bg-emerald-50 text-emerald-700" },
] as const;

function HeroArtwork() {
  return (
    <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] overflow-hidden lg:block" aria-hidden="true">
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-indigo-600/70 to-transparent" />
      <div className="absolute right-16 top-1/2 size-64 -translate-y-1/2 rounded-full border border-white/15 animate-orbit-spin" />
      <div className="absolute right-28 top-12 size-20 rounded-full bg-fuchsia-300/30 blur-3xl animate-pulse-soft" />
      <div className="absolute bottom-8 right-20 size-28 rounded-full bg-cyan-300/20 blur-3xl animate-float-slow" />
      <svg viewBox="0 0 500 280" className="absolute inset-0 h-full w-full opacity-50" fill="none">
        <path d="M80 250C155 110 210 255 285 120S400 65 520 160" stroke="white" strokeOpacity=".2" strokeWidth="2" />
        <path d="M130 280C215 140 270 270 345 150S425 125 520 200" stroke="white" strokeOpacity=".12" strokeWidth="1.5" />
      </svg>
      <div className="absolute right-24 top-20 w-48 rotate-6 rounded-2xl border border-white/25 bg-white/15 p-4 shadow-2xl backdrop-blur-md animate-float-slow">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-xl bg-white/20 text-white">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="3" y="3" width="18" height="18" rx="5" />
            </svg>
          </span>
          <span className="text-xs font-semibold text-white">Focus sprint</span>
        </div>
        <div className="mt-4 space-y-2">
          <span className="block h-2 w-3/4 rounded-full bg-white/70" />
          <span className="block h-2 w-1/2 rounded-full bg-white/30" />
        </div>
      </div>
      <div className="absolute bottom-14 right-56 w-44 -rotate-6 rounded-2xl border border-white/20 bg-slate-950/20 p-4 shadow-2xl backdrop-blur-md animate-float-slow [animation-delay:700ms]">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/70">
          <span>Progress</span>
          <span className="text-cyan-200">72%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full w-[72%] rounded-full bg-gradient-to-r from-cyan-300 to-violet-300" />
        </div>
        <svg viewBox="0 0 160 34" className="mt-3 h-8 w-full" aria-hidden="true">
          <path d="M2 26c18-20 26 2 42-8s21-15 36-4 19-11 35-2 23-5 43-10" stroke="#c4b5fd" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

function StatusAnalytics({ tasks }: { tasks: Task[] }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const counts = statusMeta.map((item) => ({
    ...item,
    count: tasks.filter((task) => task.status === item.key).length,
  }));
  const total = tasks.length;
  const circumference = 2 * Math.PI * 42;

  const donutSegments = counts.reduce<
    Array<(typeof counts)[number] & { dash: number; offset: number }>
  >((segments, item) => {
    const dash = total ? (item.count / total) * circumference : 0;
    const previous = segments[segments.length - 1];
    return [
      ...segments,
      { ...item, dash, offset: previous ? previous.offset + previous.dash : 0 },
    ];
  }, []);

  const active = counts.find((item) => item.key === hovered);

  return (
    <section
      className="grid gap-4 rounded-card border border-white/70 bg-white/75 p-5 shadow-card backdrop-blur-xl lg:grid-cols-[minmax(0,1fr)_250px] lg:p-6"
      aria-label="Status analytics"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-600">
              Live overview
            </p>
            <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-ink-950">
              Status analytics
            </h2>
          </div>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700">
            Current view
          </span>
        </div>

        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <div className="relative size-44 shrink-0">
            <svg
              viewBox="0 0 110 110"
              className="size-full -rotate-90"
              role="img"
              aria-label={`Task status distribution for ${total} tasks`}
            >
              <circle cx="55" cy="55" r="42" stroke="currentColor" strokeWidth="10" fill="none" className="text-slate-100" />
              {donutSegments.map((item) => (
                <circle
                  key={item.key}
                  cx="55"
                  cy="55"
                  r="42"
                  stroke={item.color}
                  strokeWidth={hovered === item.key ? 13 : 10}
                  strokeDasharray={`${item.dash} ${circumference - item.dash}`}
                  strokeDashoffset={-item.offset}
                  strokeLinecap="round"
                  fill="none"
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHovered(item.key)}
                  onMouseLeave={() => setHovered(null)}
                />
              ))}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-3xl font-bold text-ink-950 animate-pop-in">
                {active ? active.count : total}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                {active ? active.label : "Total tasks"}
              </span>
              {active && (
                <span className="mt-1 text-xs font-semibold text-brand-600">
                  {total ? Math.round((active.count / total) * 100) : 0}%
                </span>
              )}
            </div>
          </div>

          <div className="w-full space-y-2">
            {counts.map((item) => (
              <div
                key={item.key}
                onMouseEnter={() => setHovered(item.key)}
                onMouseLeave={() => setHovered(null)}
                className={`flex items-center justify-between rounded-xl border border-transparent px-3 py-2.5 transition-colors ${
                  hovered === item.key ? "border-line bg-surface" : ""
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-ink-700">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.label}
                </span>
                <span className="font-mono text-xs font-semibold text-ink-600">
                  {item.count}{" "}
                  <span className="text-ink-500">
                    ({total ? Math.round((item.count / total) * 100) : 0}%)
                  </span>
                </span>
              </div>
            ))}
            {total === 0 && (
              <p className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-500">
                Your status breakdown will appear here as tasks arrive.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        {[
          { label: "Total Tasks", value: total, color: "from-indigo-500 to-violet-500", progress: total ? 100 : 0 },
          { label: "In Progress", value: counts[1].count, color: "from-sky-400 to-blue-600", progress: total ? (counts[1].count / total) * 100 : 0 },
          { label: "High Priority", value: tasks.filter((task) => task.priority === "HIGH").length, color: "from-rose-400 to-red-600", progress: total ? (tasks.filter((task) => task.priority === "HIGH").length / total) * 100 : 0 },
          { label: "Completed", value: counts[2].count, color: "from-emerald-400 to-teal-600", progress: total ? (counts[2].count / total) * 100 : 0 },
        ].map((kpi) => (
          <div key={kpi.label} className="relative overflow-hidden rounded-2xl border border-line bg-surface p-3.5 shadow-sm">
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${kpi.color}`} />
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">{kpi.label}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-ink-950 animate-pop-in">{kpi.value}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <span
                className={`block h-full rounded-full bg-gradient-to-r ${kpi.color} transition-[width] duration-700`}
                style={{ width: `${Math.min(100, kpi.progress)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function queryValue(value: string | null, fallback = "") {
  return value ?? fallback;
}

export function TaskList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const toast = useToast();

  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const status = queryValue(searchParams.get("status")) as TaskStatus | "";
  const priority = queryValue(searchParams.get("priority")) as TaskPriority | "";
  const search = queryValue(searchParams.get("search"));

  const [data, setData] = useState({
    tasks: [] as Task[],
    page,
    limit: LIMIT,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const setQuery = useCallback(
    (changes: Record<string, string>) => {
      setLoading(true);
      setError("");
      const next = new URLSearchParams(searchParams.toString());

      Object.entries(changes).forEach(([key, value]) =>
        value ? next.set(key, value) : next.delete(key),
      );

      router.push(`${pathname}${next.toString() ? `?${next.toString()}` : ""}`);
    },
    [pathname, router, searchParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => setQuery({ search: value, page: "1" }),
    [setQuery],
  );

  const handleStatusChange = useCallback(
    (value: TaskStatus | "") => setQuery({ status: value, page: "1" }),
    [setQuery],
  );

  const handlePriorityChange = useCallback(
    (value: TaskPriority | "") => setQuery({ priority: value, page: "1" }),
    [setQuery],
  );

  const clearFilters = useCallback(() => {
    setLoading(true);
    router.push(pathname);
  }, [pathname, router]);

  useEffect(() => {
    const controller = new AbortController();

    getTasks({
      page,
      limit: LIMIT,
      status: status || undefined,
      priority: priority || undefined,
      search: search || undefined,
      signal: controller.signal,
    })
      .then(setData)
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === "AbortError") return;
        setError(requestError instanceof Error ? requestError.message : "Unable to load tasks.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, priority, retry, search, status]);

  const hasFilters = Boolean(search || status || priority);
  const empty = !loading && !error && data.tasks.length === 0;

  const filterKey = useMemo(
    () => [search, status, priority].filter(Boolean).join(" · "),
    [priority, search, status],
  );

  function handleDelete(task: Task) {
    setDeleteTarget(task);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;

    // Save task details before deleting it.
    const { id, title } = deleteTarget;

    setDeleting(true);
    setRemovingId(id);

    try {
      await deleteTask(id);

      // Show success toast only after the API confirms deletion.
      toast.success(
        "Task deleted successfully",
        `"${title}" was removed from your list.`,
      );

      setDeleteTarget(null);

      if (data.tasks.length === 1 && page > 1) {
        setQuery({ page: String(page - 1) });
      } else {
        setRetry((value) => value + 1);
      }
    } catch (requestError) {
      setRemovingId(null);

      // Show error toast only when deletion fails.
      toast.error(
        "Could not delete task",
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete this task.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-8">
      <section className="relative isolate min-h-[250px] overflow-hidden rounded-[1.75rem] border border-indigo-400/20 bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-6 shadow-2xl shadow-indigo-900/15 sm:p-9">
        <div className="relative z-30 max-w-xl">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-indigo-100">
            Workspace
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Your tasks
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-indigo-100 sm:text-base">
            Keep priorities clear, move work forward, and stay on top of what is due next.
          </p>
          <Link href="/tasks/new" className="relative z-30 inline-flex w-full sm:w-auto">
            <Button className="mt-7 w-full border border-brand-600 bg-[#4F46E5] font-semibold text-white shadow-lg shadow-indigo-950/25 transition-colors duration-200 hover:bg-[#4338CA] sm:w-auto">
              + Create task
            </Button>
          </Link>
        </div>
        <div className="absolute -bottom-20 left-1/3 size-48 rounded-full bg-fuchsia-400/20 blur-3xl animate-pulse-soft" />
        <HeroArtwork />
      </section>

      <StatusAnalytics tasks={data.tasks} />

      <TaskFilters
        key={search}
        search={search}
        status={status}
        priority={priority}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onPriorityChange={handlePriorityChange}
        onClear={clearFilters}
        hasFilters={hasFilters}
      />

      {loading && data.tasks.length === 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading tasks" aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton-shimmer h-64 rounded-card border border-line" />
          ))}
        </div>
      )}

      {error && (
        <div className="animate-slide-in rounded-card border border-danger-600/20 bg-danger-50 p-6 text-center">
          <p className="font-semibold text-danger-700">We couldn’t load your tasks.</p>
          <p className="mt-1 text-sm text-danger-700/85">{error}</p>
          <Button
            className="mt-4"
            variant="secondary"
            onClick={() => {
              setLoading(true);
              setRetry((value) => value + 1);
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {empty && (
        <div className="animate-fade-up rounded-card border border-dashed border-line-strong bg-surface px-6 py-16 text-center shadow-card">
          <div className="animate-float mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <svg viewBox="0 0 64 64" className="size-9" fill="none" aria-hidden="true">
              <rect x="15" y="13" width="34" height="40" rx="6" stroke="currentColor" strokeWidth="3" />
              <path d="m23 33 6 6 13-14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M24 8h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="mt-5 text-lg font-bold text-ink-950">No tasks found</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-500">
            Try adjusting {filterKey ? "your filters" : "your view"}, or create a task to get started.
          </p>
          {hasFilters && (
            <Button variant="secondary" className="mt-5" onClick={() => router.push(pathname)}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {data.tasks.length > 0 && (
        <div className={`grid gap-4 transition-opacity duration-300 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : "opacity-100"}`}>
          {data.tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              index={index}
              isRemoving={removingId === task.id}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        onPageChange={(nextPage) => setQuery({ page: String(nextPage) })}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this task?"
        description={`This will permanently remove “${deleteTarget?.title ?? "this task"}”. This action cannot be undone.`}
        busy={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
