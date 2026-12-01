import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "./helpers.js";

describe("system routes", () => {
  it("reports health", async () => {
    const res = await request(app).get("/api/health");
    expect(res.body).toEqual({ status: "ok" });
  });

  it("serves the OpenAPI document", async () => {
    const res = await request(app).get("/api/openapi.json");
    expect(res.body.paths).toHaveProperty(["/api/todos"]);
  });

  it("returns JSON 404 for unknown routes", async () => {
    const res = await request(app).get("/api/nope");
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Route not found.");
  });
});
