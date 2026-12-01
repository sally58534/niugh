import { execSync } from "node:child_process";

import { testEnv } from "./test-env.js";

// Brings the test database in line with schema.prisma (creates it if missing).
export default function setup() {
  execSync("npx prisma db push --skip-generate", {
    stdio: "inherit",
    env: { ...process.env, ...testEnv }
  });
}
