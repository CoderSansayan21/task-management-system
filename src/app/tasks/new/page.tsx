import Link from "next/link";
import { TaskForm } from "@/components/tasks/TaskForm";

export default function NewTaskPage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-transparent">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/tasks" className="text-sm font-semibold text-brand-700 transition-colors hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">← Back to tasks</Link>
        <div className="animate-fade-in-up relative mt-8 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/75 p-5 shadow-2xl shadow-indigo-900/10 backdrop-blur-xl sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-violet-200/50 blur-3xl" />
          <div className="relative">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-600">New task</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink-950">Create a task</h1>
          <p className="mt-3 text-sm leading-6 text-ink-600">Capture the next piece of work and give it a clear priority.</p>
          <div className="mt-8"><TaskForm mode="create" /></div>
          </div>
        </div>
      </div>
    </main>
  );
}
