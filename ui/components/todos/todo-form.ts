import type { Priority, UpdateTodoRequest } from "@niugh-internal/todo-api-client";

export type TodoFormValues = {
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
};

export const emptyTodoForm = {
  title: "",
  description: "",
  dueDate: "",
  priority: "MEDIUM"
} satisfies TodoFormValues;

// Empty fields are sent as null so that clearing them in the edit form
// actually clears them; undefined would mean "leave unchanged".
export function toUpdateTodoRequest(values: TodoFormValues): UpdateTodoRequest {
  return {
    title: values.title,
    description: values.description.trim() || null,
    dueDate: values.dueDate ? new Date(values.dueDate) : null,
    priority: values.priority
  };
}
