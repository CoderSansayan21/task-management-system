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

type InFlightTaskListRequest = {
  controller: AbortController;
  promise: Promise<TaskListResponse>;
  consumers: number;
  settled: boolean;
  abortTimer: ReturnType<typeof setTimeout> | null;
};

const inFlightTaskListRequests = new Map<string, InFlightTaskListRequest>();

function abortError() {
  return new DOMException("The operation was aborted.", "AbortError");
}

function scheduleTaskListAbort(key: string, request: InFlightTaskListRequest) {
  if (request.settled || request.consumers > 0 || request.abortTimer !== null) return;

  request.abortTimer = setTimeout(() => {
    request.abortTimer = null;
    if (request.settled || request.consumers > 0) return;
    if (inFlightTaskListRequests.get(key) === request) {
      inFlightTaskListRequests.delete(key);
    }
    request.controller.abort();
  }, 0);
}

function subscribeToTaskListRequest(
  key: string,
  request: InFlightTaskListRequest,
  signal?: AbortSignal,
): Promise<TaskListResponse> {
  if (signal?.aborted) return Promise.reject(abortError());

  request.consumers += 1;
  let released = false;
  let abortHandler: (() => void) | undefined;

  const release = () => {
    if (released) return;
    released = true;
    if (signal && abortHandler) signal.removeEventListener("abort", abortHandler);
    request.consumers -= 1;
    scheduleTaskListAbort(key, request);
  };

  return new Promise<TaskListResponse>((resolve, reject) => {
    abortHandler = () => {
      release();
      reject(abortError());
    };
    signal?.addEventListener("abort", abortHandler, { once: true });

    request.promise.then(
      (value) => {
        if (released) return;
        release();
        resolve(value);
      },
      (error: unknown) => {
        if (released) return;
        release();
        reject(error);
      },
    );
  });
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
  const url = `/api/tasks${queryString ? `?${queryString}` : ""}`;
  const existingRequest = inFlightTaskListRequests.get(url);
  if (existingRequest) {
    if (existingRequest.abortTimer !== null) {
      clearTimeout(existingRequest.abortTimer);
      existingRequest.abortTimer = null;
    }
    return subscribeToTaskListRequest(url, existingRequest, params.signal);
  }

  const inFlightRequest: InFlightTaskListRequest = {
    controller: new AbortController(),
    promise: Promise.resolve(undefined as never),
    consumers: 0,
    settled: false,
    abortTimer: null,
  };
  inFlightRequest.promise = request<TaskListResponse>(url, { signal: inFlightRequest.controller.signal });
  inFlightTaskListRequests.set(url, inFlightRequest);
  inFlightRequest.promise.then(
    () => {
      inFlightRequest.settled = true;
      if (inFlightTaskListRequests.get(url) === inFlightRequest) inFlightTaskListRequests.delete(url);
    },
    () => {
      inFlightRequest.settled = true;
      if (inFlightTaskListRequests.get(url) === inFlightRequest) inFlightTaskListRequests.delete(url);
    },
  );
  return subscribeToTaskListRequest(url, inFlightRequest, params.signal);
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
