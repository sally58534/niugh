import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";

import { verifyAuthToken } from "../src/utils/jwt.js";
import { app, registerUser, resetDatabase, testUsers } from "./helpers.js";

beforeEach(resetDatabase);

describe("POST /api/auth/register", () => {
  it("creates an account and returns a token", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send(testUsers.student);

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(testUsers.student.email);
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(verifyAuthToken(res.body.token).userId).toBe(res.body.user.id);
  });

  it("rejects a duplicate email", async () => {
    await registerUser();

    const res = await request(app)
      .post("/api/auth/register")
      .send(testUsers.student);

    expect(res.status).toBe(409);
  });

  it.each([
    ["an invalid email", { email: "not-an-email", password: "secret123" }],
    ["a short password", { email: "short@example.test", password: "123" }],
    ["an empty body", {}]
  ])("rejects %s", async (_label, body) => {
    const res = await request(app).post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Validation failed.");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    await registerUser();
  });

  it("returns a token for valid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send(testUsers.student);

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(testUsers.student.email);
  });

  it("rejects a wrong password", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ ...testUsers.student, password: "wrong-password" });

    expect(res.status).toBe(401);
  });

  it("gives the same error for an unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.test", password: "whatever1" });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid email or password.");
  });
});
