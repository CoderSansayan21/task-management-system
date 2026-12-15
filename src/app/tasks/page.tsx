import { Suspense } from "react";
import { TaskList } from "@/components/tasks/TaskList";

export default function TasksPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="rounded-card border border-line bg-surface p-10 text-center text-sm text-ink-500 shadow-card">Loading tasks…</div>}>
        <TaskList />
      </Suspense>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-[calc(100vh-4rem)] bg-transparent"><div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">{children}</div></main>;
}
