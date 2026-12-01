import { defineConfig } from "vitest/config";

import { testEnv } from "./tests/test-env.js";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: ["tests/global-setup.ts"],
    // Every file talks to the same database, so run them one at a time.
    fileParallelism: false,
    env: testEnv
  }
});
