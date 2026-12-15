import Link from "next/link";
import { TaskForm } from "@/components/tasks/TaskForm";

export default function NewTaskPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/tasks" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">← Back to tasks</Link>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/60 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-indigo-600">New task</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Create a task</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Capture the next piece of work and give it a clear priority.</p>
          <div className="mt-8"><TaskForm mode="create" /></div>
        </div>
      </div>
    </main>
  );
}
