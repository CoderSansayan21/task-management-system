import { Prisma } from "@/generated/prisma/client";
import { handleApiError, jsonResponse, parseJson } from "@/lib/api-error";
import { prisma } from "@/lib/prisma";
import {
  parseCreateTask,
  parseTaskQuery,
  type TaskQuery,
} from "@/lib/validations/task";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const query: TaskQuery = parseTaskQuery(new URL(request.url).searchParams);
    const where: Prisma.TaskWhereInput = {};

    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;
    if (query.search) {
      where.title = { contains: query.search, mode: "insensitive" };
    }

    const [tasks, total] = await prisma.$transaction([
      prisma.task.findMany({
        where,
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.task.count({ where }),
    ]);

    return jsonResponse({
      tasks,
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const data = parseCreateTask(await parseJson(request));
    const task = await prisma.task.create({ data });
    return jsonResponse(task, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
