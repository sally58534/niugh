import { Router } from "express";
import { z } from "zod";

import { prisma } from "../lib/prisma.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { AppError } from "../utils/app-error.js";

const router = Router();
const priorityValues = ["LOW", "MEDIUM", "HIGH"] as const;
type Priority = (typeof priorityValues)[number];

const optionalDateField = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine((value) => !value || !Number.isNaN(new Date(value).getTime()), {
    message: "Please provide a valid date."
  });

const createTodoSchema = z.object({
  title: z.string().trim().min(1, "A title is required.").max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  priority: z.enum(priorityValues).optional(),
  dueDate: optionalDateField,
  completed: z.boolean().optional()
});

const updateTodoSchema = createTodoSchema.partial();

const todoQuerySchema = z.object({
  status: z.enum(["all", "active", "completed"]).optional(),
  priority: z.enum(priorityValues).optional(),
  search: z.string().trim().optional(),
  dueBefore: z.string().trim().optional(),
  dueAfter: z.string().trim().optional()
});

const idSchema = z.string().trim().min(1, "A valid identifier is required.");

function toDate(value?: string | null) {
  if (!value) {
    return undefined;
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError("Please provide a valid date.", 400);
  }

  return parsedDate;
}

router.use(requireAuth);

router.get("/", async (req: AuthenticatedRequest, res) => {
  const userId = idSchema.parse(req.userId);
  const {
    status = "all",
    priority,
    search,
    dueBefore,
    dueAfter
  } = todoQuerySchema.parse(req.query);

  const beforeDate = toDate(dueBefore);
  const afterDate = toDate(dueAfter);
  const dueDateFilter: { lte?: Date; gte?: Date } = {};

  if (beforeDate) {
    dueDateFilter.lte = beforeDate;
  }

  if (afterDate) {
    dueDateFilter.gte = afterDate;
  }

  const where = {
    userId,
    ...(status === "active" ? { completed: false } : {}),
    ...(status === "completed" ? { completed: true } : {}),
    ...(priority ? { priority } : {}),
    ...(search
      ? {
          OR: [
            {
              title: {
                contains: search,
                mode: "insensitive" as const
              }
            },
            {
              description: {
                contains: search,
                mode: "insensitive" as const
              }
            }
          ]
        }
      : {}),
    ...(beforeDate || afterDate ? { dueDate: dueDateFilter } : {})
  };

  const todos = await prisma.todo.findMany({
    where,
    // Open tasks first, soonest deadline first.
    orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }]
  });

  res.json({
    items: todos
  });
});

router.post("/", async (req: AuthenticatedRequest, res) => {
  const userId = idSchema.parse(req.userId);
  const payload = createTodoSchema.parse(req.body);

  const todo = await prisma.todo.create({
    data: {
      title: payload.title,
      description: payload.description?.trim() || null,
      priority: payload.priority ?? "MEDIUM",
      dueDate: toDate(payload.dueDate) ?? null,
      completed: payload.completed ?? false,
      userId
    }
  });

  res.status(201).json({
    todo
  });
});

router.patch("/:id", async (req: AuthenticatedRequest, res) => {
  const userId = idSchema.parse(req.userId);
  const todoId = idSchema.parse(req.params.id);
  const payload = updateTodoSchema.parse(req.body);

  const data: {
    title?: string;
    description?: string | null;
    priority?: Priority;
    dueDate?: Date | null;
    completed?: boolean;
  } = {};

  if (payload.title !== undefined) {
    data.title = payload.title;
  }

  if (payload.description !== undefined) {
    data.description = payload.description?.trim() || null;
  }

  if (payload.priority !== undefined) {
    data.priority = payload.priority;
  }

  // undefined = leave as is, null = clear the date
  if (payload.dueDate !== undefined) {
    const dueDate = payload.dueDate ? toDate(payload.dueDate) : null;
    data.dueDate = dueDate ?? null;
  }

  if (payload.completed !== undefined) {
    data.completed = payload.completed;
  }

  // Filtering on userId as well means another user's id just comes back as 404.
  const result = await prisma.todo.updateMany({
    where: {
      id: todoId,
      userId
    },
    data
  });

  if (result.count === 0) {
    throw new AppError("Todo not found.", 404);
  }

  const todo = await prisma.todo.findFirst({
    where: {
      id: todoId,
      userId
    }
  });

  res.json({
    todo
  });
});

router.delete("/:id", async (req: AuthenticatedRequest, res) => {
  const userId = idSchema.parse(req.userId);
  const todoId = idSchema.parse(req.params.id);

  const result = await prisma.todo.deleteMany({
    where: {
      id: todoId,
      userId
    }
  });

  if (result.count === 0) {
    throw new AppError("Todo not found.", 404);
  }

  res.status(204).send();
});

export default router;
