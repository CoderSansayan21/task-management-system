import { NextResponse } from "next/server";
import { z } from "zod";

export type ApiErrorDetail = {
  field: string;
  message: string;
};

type ApiErrorBody = {
  error: string;
  details?: ApiErrorDetail[];
};

export class ApiError extends Error {
  readonly status: number;
  readonly details?: ApiErrorDetail[];

  constructor(status: number, message: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const responseHeaders = { "Cache-Control": "no-store" };

export function jsonResponse<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, { status, headers: responseHeaders });
}

export function validationDetails(error: z.ZodError): ApiErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : "request",
    message: issue.message,
  }));
}

export function validationError(error: z.ZodError): ApiError {
  return new ApiError(400, "Validation failed", validationDetails(error));
}

export async function parseJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "Malformed JSON");
  }
}

function isNotFoundError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return false;
  }

  return error.code === "P2025";
}

export function handleApiError(error: unknown): NextResponse<ApiErrorBody> {
  if (error instanceof ApiError) {
    return jsonResponse(
      { error: error.message, ...(error.details ? { details: error.details } : {}) },
      error.status,
    );
  }

  if (error instanceof z.ZodError) {
    return jsonResponse(
      { error: "Validation failed", details: validationDetails(error) },
      400,
    );
  }

  if (isNotFoundError(error)) {
    return jsonResponse({ error: "Task not found" }, 404);
  }

  console.error(error);
  return jsonResponse({ error: "Internal server error" }, 500);
}
