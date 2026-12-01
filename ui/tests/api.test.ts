import { ResponseError } from "@niugh-internal/todo-api-client";
import { describe, expect, it } from "vitest";

import { withApiError } from "@/lib/api";

const failedWith = (status: number, body: unknown) =>
  Promise.reject(
    new ResponseError(
      new Response(JSON.stringify(body), { status }),
      "Response returned an error code"
    )
  );

describe("withApiError", () => {
  it("passes successful results through", async () => {
    await expect(withApiError(Promise.resolve("ok"))).resolves.toBe("ok");
  });

  it("uses the message sent by the backend", async () => {
    await expect(
      withApiError(failedWith(409, { message: "An account with this email already exists." }))
    ).rejects.toThrow("An account with this email already exists.");
  });

  it("falls back to the original error when the body has no message", async () => {
    await expect(withApiError(failedWith(500, {}))).rejects.toThrow("Response returned an error code");
  });
});
