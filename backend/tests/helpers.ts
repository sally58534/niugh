import request from "supertest";

import { createApp } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

export const app = createApp();

export const testUsers = {
  student: { email: "student@example.test", password: "revision-2026" },
  freelancer: { email: "freelancer@example.test", password: "invoices-42" }
};

export const sampleTodos = [
  {
    title: "Submit database assignment",
    description: "Upload ER diagram to the portal",
    priority: "HIGH",
    dueDate: "2026-12-05"
  },
  {
    title: "Read chapter 4",
    description: "Normalization and indexes",
    priority: "MEDIUM",
    dueDate: "2026-12-12"
  },
  {
    title: "Send invoice to client",
    priority: "LOW"
  }
] as const;

export async function resetDatabase() {
  await prisma.todo.deleteMany();
  await prisma.user.deleteMany();
}

export async function registerUser(user = testUsers.student) {
  const res = await request(app).post("/api/auth/register").send(user);
  return { token: res.body.token as string, user: res.body.user };
}

export function authed(token: string) {
  const header = { Authorization: `Bearer ${token}` };

  return {
    get: (url: string) => request(app).get(url).set(header),
    post: (url: string) => request(app).post(url).set(header),
    patch: (url: string) => request(app).patch(url).set(header),
    delete: (url: string) => request(app).delete(url).set(header)
  };
}

export async function seedTodos(token: string) {
  const api = authed(token);
  const created = [];

  for (const todo of sampleTodos) {
    const res = await api.post("/api/todos").send(todo);
    created.push(res.body.todo);
  }

  return created;
}
