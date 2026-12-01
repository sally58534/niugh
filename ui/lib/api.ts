import {
  AuthApi,
  Configuration,
  ResponseError,
  SystemApi,
  TodosApi,
  TodoGETStatusEnum,
  AuthCredentials,
  AuthResponse,
  TodoListResponse,
  CreateTodoRequest,
  TodoResponse,
  UpdateTodoRequest
} from "@niugh-internal/todo-api-client";
import { TodoFilters } from "./types";
import { API_BASE_URL, TOKEN_STORAGE_KEY } from "./consts";

function readStoredAccessToken() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? "";
}

export function setApiAccessToken(token: string | null | undefined) {
  if (typeof window !== "undefined") {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  }
}

// Token is read on every request, so logging in/out takes effect without rebuilding the clients.
export const configuration = new Configuration({
  basePath: API_BASE_URL,
  accessToken: async () => readStoredAccessToken()
});

export const authApi = new AuthApi(configuration);
export const todoApi = new TodosApi(configuration);
export const systemApi = new SystemApi(configuration);

// Surface the backend's { message } instead of the SDK's generic error.
export async function withApiError<T>(request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ResponseError) {
      const errorBody = (await error.response.json().catch(() => null)) as {
        message?: string;
      } | null;

      throw new Error(errorBody?.message ?? error.message);
    }

    throw error;
  }
}

function normalizeStatus(
  status?: TodoFilters["status"]
): TodoGETStatusEnum | undefined {
  return status;
}

export const api = {
  setAccessToken: setApiAccessToken,

  register(payload: AuthCredentials): Promise<AuthResponse> {
    return withApiError(authApi.authRegister({ authCredentials: payload }));
  },

  login(payload: AuthCredentials): Promise<AuthResponse> {
    return withApiError(authApi.authLogin({ authCredentials: payload }));
  },

  getTodos(filters: TodoFilters = {}): Promise<TodoListResponse> {
    return withApiError(
      todoApi.todoGET({
        status: normalizeStatus(filters.status),
        priority: filters.priority,
        search: filters.search,
        dueBefore: filters.dueBefore,
        dueAfter: filters.dueAfter
      })
    );
  },

  createTodo(payload: CreateTodoRequest): Promise<TodoResponse> {
    return withApiError(todoApi.todoPOST({ createTodoRequest: payload }));
  },

  updateTodo(id: string, payload: UpdateTodoRequest): Promise<TodoResponse> {
    return withApiError(todoApi.todoPATCH({ id, updateTodoRequest: payload }));
  },

  deleteTodo(id: string): Promise<void> {
    return withApiError(todoApi.todoDELETE({ id }));
  }
};
