// The generated SDK already prefixes paths with /api, so strip it from the env value.
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"
).replace(/\/api\/?$/, "");

export const TOKEN_STORAGE_KEY = "todo-app-token";

export const USER_STORAGE_KEY = "todo-app-user";
export const AUTH_SESSION_EVENT = "todo-auth-session-change";
