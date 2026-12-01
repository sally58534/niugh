import { describe, expect, it } from "vitest";

import { toUpdateTodoRequest } from "@/components/todos/todo-form";

describe("toUpdateTodoRequest", () => {
  it("maps form values to the API shape", () => {
    expect(
      toUpdateTodoRequest({
        title: "Read chapter 4",
        description: "Normalization",
        dueDate: "2026-12-12",
        priority: "LOW"
      })
    ).toEqual({
      title: "Read chapter 4",
      description: "Normalization",
      dueDate: new Date("2026-12-12"),
      priority: "LOW"
    });
  });

  it("sends null for cleared fields so the backend removes them", () => {
    const request = toUpdateTodoRequest({
      title: "Read chapter 4",
      description: "   ",
      dueDate: "",
      priority: "MEDIUM"
    });

    expect(request.description).toBeNull();
    expect(request.dueDate).toBeNull();
  });
});
