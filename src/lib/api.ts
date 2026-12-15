import type {
  ApiErrorResponse,
  Task,
  TaskInput,
  TaskListResponse,
  TaskPriority,
  TaskStatus,
} from "@/types/task";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly details: ApiErrorResponse["details"];

  constructor(status: number, body: ApiErrorResponse) {
    super(body.error);
    this.name = "ApiRequestError";
    this.status = status;
    this.details = body.details;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    let body: ApiErrorResponse = { error: "Request failed" };
    try {
      body = (await response.json()) as ApiErrorResponse;
    } catch {
      // Keep the generic fallback when the response is not JSON.
    }
    throw new ApiRequestError(response.status, body);
  }

  return (await response.json()) as T;
}

export type TaskListParams = {
  page?: number;
  limit?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  signal?: AbortSignal;
};

export function getTasks(params: TaskListParams = {}): Promise<TaskListResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.status) query.set("status", params.status);
  if (params.priority) query.set("priority", params.priority);
  if (params.search) query.set("search", params.search);

  const queryString = query.toString();
  return request<TaskListResponse>(`/api/tasks${queryString ? `?${queryString}` : ""}`, {
    signal: params.signal,
  });
}

export function getTask(id: string, signal?: AbortSignal): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`, { signal });
}

export function createTask(data: TaskInput): Promise<Task> {
  return request<Task>("/api/tasks", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateTask(id: string, data: Partial<TaskInput>): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteTask(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/api/tasks/${id}`, { method: "DELETE" });
}
