import { ApiError, handleApiError, jsonResponse, parseJson } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";
import { parseTaskId, parseUpdateTask } from "@/lib/validations/task";

export const dynamic = "force-dynamic";

type TaskRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: TaskRouteContext) {
  try {
    const id = parseTaskId((await context.params).id);
    const task = await prisma.task.findUnique({ where: { id } });

    if (!task) {
      throw new ApiError(404, "Task not found");
    }

    return jsonResponse(task);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, context: TaskRouteContext) {
  try {
    const id = parseTaskId((await context.params).id);
    const data = parseUpdateTask(await parseJson(request));
    const task = await prisma.task.update({ where: { id }, data });
    return jsonResponse(task);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: TaskRouteContext) {
  try {
    const id = parseTaskId((await context.params).id);
    await prisma.task.delete({ where: { id } });
    return jsonResponse({ message: "Task deleted successfully" });
  } catch (error) {
    return handleApiError(error);
  }
}
