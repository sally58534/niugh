import type { Todo } from "@niugh-internal/todo-api-client";

export const todos: Todo[] = [
  {
    id: "todo-1",
    title: "Submit database assignment",
    description: "Upload ER diagram to the portal",
    completed: false,
    priority: "HIGH",
    dueDate: new Date("2026-12-05T12:00:00.000Z"),
    createdAt: new Date("2026-11-20T10:00:00.000Z"),
    updatedAt: new Date("2026-11-20T10:00:00.000Z"),
    userId: "user-1"
  },
  {
    id: "todo-2",
    title: "Send invoice to client",
    description: null,
    completed: true,
    priority: "LOW",
    dueDate: null,
    createdAt: new Date("2026-11-21T09:30:00.000Z"),
    updatedAt: new Date("2026-11-22T08:00:00.000Z"),
    userId: "user-1"
  }
];
