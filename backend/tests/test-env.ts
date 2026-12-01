export const testEnv = {
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/todo_app_test?schema=public",
  JWT_SECRET: "test-secret",
  NODE_ENV: "test"
};
