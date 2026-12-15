"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Task } from "@/types/task";

type TaskCardProps = {
  task: Task;
  onDelete: (task: Task) => void;
};

function formatDate(value: string | null) {
  if (!value) return "No due date";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function formatCreatedDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function TaskCard({ task, onDelete }: TaskCardProps) {
  return (
    <article className="flex min-h-64 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge value={task.status} />
          <Badge value={task.priority} />
        </div>
        <span className="text-xs text-slate-400" title={task.createdAt}>Created {formatCreatedDate(task.createdAt)}</span>
      </div>
      <h2 className="mt-5 line-clamp-2 text-lg font-bold tracking-tight text-slate-950">{task.title}</h2>
      <p className="mt-2 line-clamp-3 min-h-18 text-sm leading-6 text-slate-600">{task.description || "No description provided."}</p>
      <div className="mt-auto border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Due date</p>
        <p className={`mt-1 text-sm font-semibold ${task.dueDate ? "text-slate-700" : "text-slate-400"}`}>{formatDate(task.dueDate)}</p>
        <div className="mt-4 flex gap-2">
          <Link href={`/tasks/${task.id}`} className="flex-1">
            <Button variant="secondary" className="w-full">Edit</Button>
          </Link>
          <Button variant="ghost" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onDelete(task)}>Delete</Button>
        </div>
      </div>
    </article>
  );
}
