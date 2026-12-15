import type { TaskPriority, TaskStatus } from "@/types/task";

type BadgeProps = {
  value: TaskStatus | TaskPriority;
};

const styles: Record<TaskStatus | TaskPriority, string> = {
  TODO: "bg-slate-100 text-slate-700 ring-slate-200",
  IN_PROGRESS: "bg-sky-50 text-sky-700 ring-sky-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  LOW: "bg-slate-100 text-slate-700 ring-slate-200",
  MEDIUM: "bg-amber-50 text-amber-700 ring-amber-200",
  HIGH: "bg-rose-50 text-rose-700 ring-rose-200",
};

function label(value: string) {
  return value.replaceAll("_", " ");
}

export function Badge({ value }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ring-1 ring-inset ${styles[value]}`}>
      {label(value)}
    </span>
  );
}
