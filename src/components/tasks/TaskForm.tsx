"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTask, updateTask, ApiRequestError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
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

const fieldClass = "mt-2 h-12 w-full rounded-control border border-line/90 bg-surface/90 px-3.5 text-sm text-ink-950 shadow-sm shadow-indigo-950/5 outline-none transition-[border-color,box-shadow,background-color,transform] duration-200 placeholder:text-ink-500 hover:border-brand-100 focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-100 focus:shadow-md focus:shadow-brand-500/10";
const textareaClass = "mt-2 min-h-36 w-full resize-y rounded-control border border-line/90 bg-surface/90 px-3.5 py-3.5 text-sm leading-6 text-ink-950 shadow-sm shadow-indigo-950/5 outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-500 hover:border-brand-100 focus:border-brand-500 focus:bg-surface focus:ring-4 focus:ring-brand-100 focus:shadow-md focus:shadow-brand-500/10";

function dateInputValue(value: string | null | undefined) {
  return value ? value.slice(0, 10) : "";
}

function todayDateInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TaskForm({ mode, task }: TaskFormProps) {
  const router = useRouter();
  const toast = useToast();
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
    if (form.dueDate && form.dueDate < todayDateInputValue()) {
      nextErrors.dueDate = "Due date cannot be in the past.";
    }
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
      if (mode === "create") {
        await createTask(data);
        toast.success("Task created", "Your task was created successfully.");
      } else if (task) {
        await updateTask(task.id, data);
        toast.success("Task updated", "Your changes were saved successfully.");
      }
      router.push("/tasks");
    } catch (error) {
      if (error instanceof ApiRequestError) {
        const errors: Record<string, string> = {};
        error.details?.forEach((detail) => { errors[detail.field] = detail.message; });
        setFieldErrors(errors);
        if (error.status === 400) {
          setFormError("Please correct the highlighted fields.");
        } else {
          setFormError(error.message);
          toast.error("Unable to save task", error.message);
        }
      } else {
        setFormError("Something went wrong. Please try again.");
        toast.error("Unable to save task", "Something went wrong. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="animate-fade-in-up space-y-6" onSubmit={handleSubmit} noValidate>
      {formError && <div className="animate-slide-in rounded-control border border-danger-600/20 bg-danger-50/90 px-4 py-3 text-sm font-medium text-danger-700 shadow-sm" role="alert">{formError}</div>}
      <div>
        <label htmlFor="title" className="font-display text-sm font-semibold text-ink-800">Title <span className="ml-1 font-mono text-[10px] font-medium uppercase tracking-wider text-brand-600">Required</span></label>
        <input id="title" className={`${fieldClass} ${fieldErrors.title ? "border-danger-500" : ""}`} value={form.title} onChange={(event) => update("title", event.target.value)} maxLength={150} required />
        <FieldError message={fieldErrors.title} />
      </div>
      <div>
        <label htmlFor="description" className="font-display text-sm font-semibold text-ink-800">Description <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-500">Optional</span></label>
        <textarea id="description" className={`${textareaClass} ${fieldErrors.description ? "border-danger-500" : ""}`} value={form.description} onChange={(event) => update("description", event.target.value)} maxLength={2000} />
        <div className="mt-1 flex justify-between text-xs text-ink-500"><FieldError message={fieldErrors.description} /><span>{form.description.length}/2000</span></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="font-display text-sm font-semibold text-ink-800">Status</label>
          <select id="status" className={fieldClass} value={form.status} onChange={(event) => update("status", event.target.value as TaskStatus)}>{TASK_STATUSES.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select>
          <FieldError message={fieldErrors.status} />
        </div>
        <div>
          <label htmlFor="priority" className="font-display text-sm font-semibold text-ink-800">Priority</label>
          <select id="priority" className={fieldClass} value={form.priority} onChange={(event) => update("priority", event.target.value as TaskPriority)}>{TASK_PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}</select>
          <FieldError message={fieldErrors.priority} />
        </div>
      </div>
      <div>
        <label htmlFor="dueDate" className="font-display text-sm font-semibold text-ink-800">Due date <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-500">Optional</span></label>
        <input id="dueDate" type="date" min={todayDateInputValue()} className={`${fieldClass} ${fieldErrors.dueDate ? "border-danger-500" : ""}`} value={form.dueDate} onChange={(event) => update("dueDate", event.target.value)} />
        <FieldError message={fieldErrors.dueDate} />
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-line/80 pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" className="border border-line bg-surface/70" onClick={() => router.push("/tasks")} disabled={saving}>Cancel</Button>
        <Button type="submit" className="bg-gradient-to-r from-brand-600 to-violet-600 shadow-lg shadow-brand-600/20 hover:from-brand-700 hover:to-violet-700" disabled={saving}>{saving ? <Spinner label="Saving…" /> : mode === "create" ? "Create task" : "Save changes"}</Button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <span className="mt-1 block text-xs font-medium text-danger-700" role="alert">{message}</span> : null;
}
