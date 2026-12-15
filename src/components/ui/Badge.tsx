import type { TaskPriority, TaskStatus } from "@/types/task";

type BadgeProps = {
  value: TaskStatus | TaskPriority;
};

const styles: Record<TaskStatus | TaskPriority, string> = {
  TODO: "bg-status-todo-bg text-status-todo-fg ring-status-todo-fg/20",
  IN_PROGRESS: "bg-status-progress-bg text-status-progress-fg ring-status-progress-fg/20",
  COMPLETED: "bg-status-complete-bg text-status-complete-fg ring-status-complete-fg/20",
  LOW: "bg-priority-low-bg text-priority-low-fg ring-priority-low-fg/20",
  MEDIUM: "bg-priority-medium-bg text-priority-medium-fg ring-priority-medium-fg/20",
  HIGH: "bg-priority-high-bg text-priority-high-fg ring-priority-high-fg/20",
};

const dots: Record<TaskStatus | TaskPriority, string> = {
  TODO: "bg-status-todo-dot",
  IN_PROGRESS: "bg-status-progress-dot",
  COMPLETED: "bg-status-complete-dot",
  LOW: "bg-priority-low-dot",
  MEDIUM: "bg-priority-medium-dot",
  HIGH: "bg-priority-high-dot",
};

function label(value: string) {
  return value === "TODO" ? "To do" : value.replaceAll("_", " ").toLowerCase().replace(/(^| )\w/g, (letter) => letter.toUpperCase());
}

export function Badge({ value }: BadgeProps) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ring-1 ring-inset transition-colors duration-200 ${styles[value]}`}>
      {value === "TODO" || value === "IN_PROGRESS" || value === "COMPLETED" ? (
        <span className={`size-1.5 rounded-full ${dots[value]}`} aria-hidden="true" />
      ) : (
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M3.5 2.5v11M4 3h7l-1.8 2L11 7H4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {label(value)}
    </span>
  );
}
