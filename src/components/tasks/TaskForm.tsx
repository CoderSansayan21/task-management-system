"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTask, updateTask, ApiRequestError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { TASK_PRIORITIES, TASK_STATUSES, type Task, type TaskInput, type TaskPriority, type TaskStatus } from "@/types/task";

type TaskFormProps = {
  mode: "create" | "edit";
  task?: Task;
};

type FormState = {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
};

const fieldClass = "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";
const textareaClass = "mt-2 min-h-32 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function dateInputValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

export function TaskForm({ mode, task }: TaskFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "TODO",
    priority: task?.priority ?? "MEDIUM",
    dueDate: dateInputValue(task?.dueDate),
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title.trim();
    const nextErrors: Record<string, string> = {};
    if (!title) nextErrors.title = "Title is required.";
    if (title.length > 150) nextErrors.title = "Title must be 150 characters or fewer.";
    if (form.description.length > 2000) nextErrors.description = "Description must be 2000 characters or fewer.";
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    const data: TaskInput = {
      title,
      description: form.description.trim() || null,
      status: form.status,
      priority: form.priority,
      dueDate: form.dueDate || null,
    };

    setSaving(true);
    setFormError("");
    setFieldErrors({});
    try {
      if (mode === "create") await createTask(data);
      else if (task) await updateTask(task.id, data);
      router.push("/tasks");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        const errors: Record<string, string> = {};
        error.details?.forEach((detail) => { errors[detail.field] = detail.message; });
        setFieldErrors(errors);
        setFormError(error.status === 400 ? "Please correct the highlighted fields." : error.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      {formError && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700" role="alert">{formError}</div>}
      <div>
        <label htmlFor="title" className="text-sm font-semibold text-slate-800">Title</label>
        <input id="title" className={`${fieldClass} ${fieldErrors.title ? "border-rose-400" : ""}`} value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={150} required />
        <FieldError message={fieldErrors.title} />
      </div>
      <div>
        <label htmlFor="description" className="text-sm font-semibold text-slate-800">Description <span className="font-normal text-slate-400">(optional)</span></label>
        <textarea id="description" className={`${textareaClass} ${fieldErrors.description ? "border-rose-400" : ""}`} value={form.description} onChange={(event) => update("description", event.target.value)} maxLength={2000} />
        <div className="mt-1 flex justify-between text-xs text-slate-400"><FieldError message={fieldErrors.description} /><span>{form.description.length}/2000</span></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="text-sm font-semibold text-slate-800">Status</label>
          <select id="status" className={fieldClass} value={form.status} onChange={(event) => update("status", event.target.value as TaskStatus)}>{TASK_STATUSES.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select>
          <FieldError message={fieldErrors.status} />
        </div>
        <div>
          <label htmlFor="priority" className="text-sm font-semibold text-slate-800">Priority</label>
          <select id="priority" className={fieldClass} value={form.priority} onChange={(event) => update("priority", event.target.value as TaskPriority)}>{TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}</select>
          <FieldError message={fieldErrors.priority} />
        </div>
      </div>
      <div>
        <label htmlFor="dueDate" className="text-sm font-semibold text-slate-800">Due date <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="dueDate" type="date" className={`${fieldClass} ${fieldErrors.dueDate ? "border-rose-400" : ""}`} value={form.dueDate} onChange={(event) => update("dueDate", event.target.value)} />
        <FieldError message={fieldErrors.dueDate} />
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={() => router.push("/tasks")} disabled={saving}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? <Spinner label="Saving…" /> : mode === "create" ? "Create task" : "Save changes"}</Button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <span className="mt-1 block text-xs font-medium text-rose-600" role="alert">{message}</span> : null;
}
