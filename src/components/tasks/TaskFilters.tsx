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

const fieldClass = "h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function TaskFilters({ search, status, priority, onSearchChange, onStatusChange, onPriorityChange, onClear, hasFilters }: TaskFiltersProps) {
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    const nextSearch = searchDraft.trim();
    if (nextSearch === search) return;
    const timer = window.setTimeout(() => onSearchChange(nextSearch), 800);
    return () => window.clearTimeout(timer);
  }, [onSearchChange, search, searchDraft]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/60">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px_auto] md:items-end">
        <label className="block text-sm font-semibold text-slate-700">
          Search tasks
          <input className={`${fieldClass} mt-2`} value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search by title…" type="search" />
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Status
          <select className={`${fieldClass} mt-2`} value={status} onChange={(event) => onStatusChange(event.target.value as TaskStatus | "")}>
            <option value="">All statuses</option>
            <option value="TODO">To do</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-slate-700">
          Priority
          <select className={`${fieldClass} mt-2`} value={priority} onChange={(event) => onPriorityChange(event.target.value as TaskPriority | "")}>
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        {hasFilters ? <button className="h-11 rounded-xl px-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500" onClick={onClear}>Clear filters</button> : <span className="hidden h-11 md:block" />}
      </div>
    </div>
  );
}
