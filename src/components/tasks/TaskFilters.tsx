"use client";

import { useEffect, useState } from "react";
import type { TaskPriority, TaskStatus } from "@/types/task";

type TaskFiltersProps = {
  search: string;
  status: TaskStatus | "";
  priority: TaskPriority | "";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TaskStatus | "") => void;
  onPriorityChange: (value: TaskPriority | "") => void;
  onClear: () => void;
  hasFilters: boolean;
};

const fieldClass = "h-11 w-full rounded-control border border-line bg-surface/90 px-3 text-sm text-ink-800 shadow-sm shadow-indigo-950/5 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-500 focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-100";

export function TaskFilters({ search, status, priority, onSearchChange, onStatusChange, onPriorityChange, onClear, hasFilters }: TaskFiltersProps) {
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    const nextSearch = searchDraft.trim();
    if (nextSearch === search) return;
    const timer = window.setTimeout(() => onSearchChange(nextSearch), 800);
    return () => window.clearTimeout(timer);
  }, [onSearchChange, search, searchDraft]);

  return (
    <div className="rounded-card border border-white/70 bg-white/75 p-4 shadow-card backdrop-blur-xl sm:p-5">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px_auto] md:items-end">
        <label className="block text-sm font-semibold text-ink-800">
          Search tasks
          <span className="relative mt-2 block">
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" strokeLinecap="round" /></svg>
            <input className={`${fieldClass} pl-10 pr-10`} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search by title..." type="search" />
            {searchDraft && <button type="button" aria-label="Clear search" onClick={() => setSearchDraft("")} className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"><svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 8 8M14 6l-8 8" strokeLinecap="round" /></svg></button>}
          </span>
        </label>
        <label className="block text-sm font-semibold text-ink-800">
          Status
          <select className={`${fieldClass} mt-2`} value={status} onChange={(event) => onStatusChange(event.target.value as TaskStatus | "")}>
            <option value="">All statuses</option>
            <option value="TODO">To do</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-ink-800">
          Priority
          <select className={`${fieldClass} mt-2`} value={priority} onChange={(event) => onPriorityChange(event.target.value as TaskPriority | "")}>
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        {hasFilters ? <button className="h-11 rounded-control px-3 text-sm font-semibold text-ink-600 transition-colors duration-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 active:scale-[0.98]" onClick={onClear}>Clear filters</button> : <span className="hidden h-11 md:block" />}
      </div>
    </div>
  );
}
