"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { Task } from "@/types/task";

type TaskCardProps = {
  task: Task;
  onDelete: (task: Task) => void;
  index?: number;
  isRemoving?: boolean;
};

function formatDate(value: string | null) {
  if (!value) return "No due date";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

function formatCreatedDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

const covers = [
  { name: "Web & UI", className: "from-indigo-500 via-violet-500 to-fuchsia-500", accent: "#c4b5fd" },
  { name: "Audit & QA", className: "from-slate-700 via-slate-600 to-sky-500", accent: "#bae6fd" },
  { name: "Analytics", className: "from-cyan-500 via-blue-500 to-indigo-600", accent: "#a5f3fc" },
  { name: "System & API", className: "from-violet-600 via-indigo-600 to-slate-900", accent: "#ddd6fe" },
  { name: "Launch & Sprint", className: "from-rose-500 via-orange-400 to-amber-300", accent: "#fed7aa" },
  { name: "Minimal Slate", className: "from-slate-700 via-slate-600 to-slate-400", accent: "#e2e8f0" },
] as const;

function coverFor(task: Task) {
  const hash = `${task.id}${task.title}`.split("").reduce((total, character) => total + character.charCodeAt(0), 0);
  return covers[hash % covers.length];
}

function CoverArtwork({ accent }: { accent: string }) {
  return (
    <svg viewBox="0 0 420 150" className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110" fill="none" aria-hidden="true">
      <path d="M-30 130C65 44 128 168 222 82S372 25 460 88" stroke={accent} strokeOpacity=".55" strokeWidth="2" />
      <path d="M-20 151C88 58 143 181 248 98S376 61 452 116" stroke="white" strokeOpacity=".18" strokeWidth="1.5" />
      <circle cx="316" cy="48" r="34" stroke={accent} strokeOpacity=".35" />
      <circle cx="316" cy="48" r="15" fill={accent} fillOpacity=".2" />
      <rect x="42" y="36" width="105" height="72" rx="12" fill="white" fillOpacity=".12" stroke="white" strokeOpacity=".2" />
      <path d="m61 69 12 12 24-27M108 61h20M108 76h28" stroke="white" strokeOpacity=".78" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" />
    </svg>
  );
}

export function TaskCard({ task, onDelete, index = 0, isRemoving = false }: TaskCardProps) {
  const cover = coverFor(task);

  return (
    <article style={{ animationDelay: `${Math.min(index * 45, 225)}ms` }} className={`${isRemoving ? "animate-scale-out pointer-events-none" : "animate-fade-up"} group flex min-h-64 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card transition-[box-shadow,transform,opacity] duration-300 ease-out hover:-translate-y-1 hover:shadow-card-hover`}>
      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${cover.className}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/25 via-transparent to-white/10" />
        <div className="absolute -right-16 -top-16 size-48 rounded-full border border-white/25 animate-orbit-spin" />
        <div className="absolute -left-10 bottom-0 size-24 rounded-full bg-white/10 blur-2xl animate-pulse-soft" />
        <CoverArtwork accent={cover.accent} />
        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Badge value={task.status} />
            <Badge value={task.priority} />
          </div>
          <span className="rounded-full border border-white/30 bg-slate-950/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">{cover.name}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-end">
          <span className="font-mono text-[11px] text-ink-500" title={task.createdAt}>Created {formatCreatedDate(task.createdAt)}</span>
        </div>
        <h2 className="mt-3 line-clamp-2 text-lg font-semibold tracking-tight text-ink-950">{task.title}</h2>
        <p className="mt-2 line-clamp-3 min-h-18 text-sm leading-6 text-ink-600">{task.description || "No description provided."}</p>
        <div className="mt-auto border-t border-line pt-4">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500">Due date</p>
          <p className={`mt-1 text-sm font-semibold ${task.dueDate ? "text-ink-700" : "text-ink-500"}`}>{formatDate(task.dueDate)}</p>
          <div className="mt-4 flex gap-2">
            <Link href={`/tasks/${task.id}`} className="flex-1">
              <Button variant="secondary" className="w-full">Edit</Button>
            </Link>
            <Button variant="ghost" className="border border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onDelete(task)}>Delete</Button>
          </div>
        </div>
      </div>
    </article>
  );
}
