import { Priority, TodoGETStatusEnum } from "@niugh-internal/todo-api-client";

export type TodoFilters = {
  status?: TodoGETStatusEnum;
  priority?: Priority;
  search?: string;
  dueBefore?: string;
  dueAfter?: string;
};
