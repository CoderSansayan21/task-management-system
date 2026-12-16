import { TaskPriority, TaskStatus } from "@/generated/prisma/enums";
import { ApiError, validationError } from "@/lib/api-error";
import { z } from "zod";

const statusSchema = z.enum([TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED]);
const prioritySchema = z.enum([TaskPriority.LOW, TaskPriority.MEDIUM, TaskPriority.HIGH]);

function isValidCalendarDate(value: string): boolean {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function isValidDate(value: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}/.test(value) && !isValidCalendarDate(value.slice(0, 10))) {
    return false;
  }

  return !Number.isNaN(Date.parse(value));
}

function todayDateString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const dueDateSchema = z
  .string()
  .refine(isValidDate, "Invalid date")
  .refine((value) => value.slice(0, 10) >= todayDateString(), "Due date cannot be in the past")
  .transform((value) => new Date(value));

const descriptionSchema = z.preprocess(
  (value) => (value === "" ? null : value),
  z.string().max(2000).nullable().optional(),
);

const taskFields = {
  title: z.string().trim().min(1).max(150),
  description: descriptionSchema,
  status: statusSchema.default(TaskStatus.TODO),
  priority: prioritySchema.default(TaskPriority.MEDIUM),
  dueDate: dueDateSchema.nullable().optional(),
};

export const createTaskSchema = z.object(taskFields);

export const updateTaskSchema = z
  .object({
    title: taskFields.title.optional(),
    description: descriptionSchema,
    status: taskFields.status.optional(),
    priority: taskFields.priority.optional(),
    dueDate: taskFields.dueDate,
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
    path: ["request"],
  });

export const taskIdSchema = z.string().uuid();

export const taskQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: statusSchema.optional(),
  priority: prioritySchema.optional(),
  search: z.string().optional(),
});

export function parseCreateTask(value: unknown): z.infer<typeof createTaskSchema> {
  const result = createTaskSchema.safeParse(value);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

export function parseUpdateTask(value: unknown): z.infer<typeof updateTaskSchema> {
  const result = updateTaskSchema.safeParse(value);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

export function parseTaskId(value: string): string {
  const result = taskIdSchema.safeParse(value);
  if (!result.success) {
    throw new ApiError(400, "Validation failed", [
      { field: "id", message: result.error.issues[0]?.message ?? "Invalid UUID" },
    ]);
  }
  return result.data;
}

export function parseTaskQuery(searchParams: URLSearchParams): z.infer<typeof taskQuerySchema> {
  const result = taskQuerySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!result.success) throw validationError(result.error);
  return result.data;
}

export type TaskQuery = z.infer<typeof taskQuerySchema>;
