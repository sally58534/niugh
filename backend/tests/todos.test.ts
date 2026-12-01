import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import {
  app,
  authed,
  registerUser,
  resetDatabase,
  sampleTodos,
  seedTodos,
  testUsers
} from "./helpers.js";

let token: string;

beforeEach(async () => {
  await resetDatabase();
  ({ token } = await registerUser());
});

const titles = (res: request.Response) =>
  res.body.items.map((todo: { title: string }) => todo.title);

describe("authorization", () => {
  it("requires a token", async () => {
    const res = await request(app).get("/api/todos");
    expect(res.status).toBe(401);
  });

  it("rejects an invalid token", async () => {
    const res = await authed("not-a-real-token").get("/api/todos");
    expect(res.status).toBe(401);
  });
});

describe("creating todos", () => {
  it("stores a todo with defaults", async () => {
    const res = await authed(token)
      .post("/api/todos")
      .send({ title: "Buy groceries" });

    expect(res.status).toBe(201);
    expect(res.body.todo).toMatchObject({
      title: "Buy groceries",
      description: null,
      priority: "MEDIUM",
      completed: false,
      dueDate: null
    });
  });

  it("stores priority and due date", async () => {
    const res = await authed(token).post("/api/todos").send(sampleTodos[0]);

    expect(res.status).toBe(201);
    expect(res.body.todo.priority).toBe("HIGH");
    expect(res.body.todo.dueDate).toBe("2026-12-05T00:00:00.000Z");
  });

  it.each([
    ["an empty title", { title: "  " }],
    ["a title over 120 characters", { title: "x".repeat(121) }],
    ["an unknown priority", { title: "Task", priority: "URGENT" }],
    ["an invalid date", { title: "Task", dueDate: "next tuesday" }]
  ])("rejects %s", async (_label, body) => {
    const res = await authed(token).post("/api/todos").send(body);
    expect(res.status).toBe(400);
  });
});

describe("listing and filtering", () => {
  beforeEach(async () => {
    const [first] = await seedTodos(token);
    await authed(token)
      .patch(`/api/todos/${first.id}`)
      .send({ completed: true });
  });

  it("lists open todos first, ordered by due date", async () => {
    const res = await authed(token).get("/api/todos");

    expect(res.status).toBe(200);
    expect(titles(res)).toEqual([
      "Read chapter 4",
      "Send invoice to client",
      "Submit database assignment"
    ]);
  });

  it.each([
    ["status=active", ["Read chapter 4", "Send invoice to client"]],
    ["status=completed", ["Submit database assignment"]],
    ["priority=LOW", ["Send invoice to client"]],
    ["search=ER%20DIAGRAM", ["Submit database assignment"]],
    ["dueBefore=2026-12-06", ["Submit database assignment"]],
    ["dueAfter=2026-12-06", ["Read chapter 4"]]
  ])("filters by %s", async (query, expected) => {
    const res = await authed(token).get(`/api/todos?${query}`);
    expect(titles(res)).toEqual(expected);
  });

  it("rejects an unknown status filter", async () => {
    const res = await authed(token).get("/api/todos?status=archived");
    expect(res.status).toBe(400);
  });
});

describe("updating and deleting", () => {
  it("updates only the fields sent", async () => {
    const [todo] = await seedTodos(token);

    const res = await authed(token)
      .patch(`/api/todos/${todo.id}`)
      .send({ title: "Submit final assignment" });

    expect(res.status).toBe(200);
    expect(res.body.todo).toMatchObject({
      title: "Submit final assignment",
      priority: "HIGH",
      description: "Upload ER diagram to the portal"
    });
  });

  it("clears the due date when sent null", async () => {
    const [todo] = await seedTodos(token);

    const res = await authed(token)
      .patch(`/api/todos/${todo.id}`)
      .send({ dueDate: null });

    expect(res.body.todo.dueDate).toBeNull();
  });

  it("clears the description when sent null", async () => {
    const [todo] = await seedTodos(token);

    const res = await authed(token)
      .patch(`/api/todos/${todo.id}`)
      .send({ description: null });

    expect(res.body.todo.description).toBeNull();
  });

  it("deletes a todo", async () => {
    const [todo] = await seedTodos(token);

    const res = await authed(token).delete(`/api/todos/${todo.id}`);
    expect(res.status).toBe(204);

    const list = await authed(token).get("/api/todos");
    expect(titles(list)).not.toContain(todo.title);
  });

  it("returns 404 for a todo that does not exist", async () => {
    const res = await authed(token)
      .patch("/api/todos/missing-id")
      .send({ completed: true });

    expect(res.status).toBe(404);
  });
});

describe("data isolation between users", () => {
  it("keeps each user's todos private", async () => {
    const [todo] = await seedTodos(token);
    const other = await registerUser(testUsers.freelancer);
    const otherApi = authed(other.token);

    const list = await otherApi.get("/api/todos");
    expect(list.body.items).toEqual([]);

    const update = await otherApi
      .patch(`/api/todos/${todo.id}`)
      .send({ title: "Hijacked" });
    expect(update.status).toBe(404);

    const remove = await otherApi.delete(`/api/todos/${todo.id}`);
    expect(remove.status).toBe(404);

    const ownerView = await authed(token).get("/api/todos");
    expect(titles(ownerView)).toContain("Submit database assignment");
  });
});
