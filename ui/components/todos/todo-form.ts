import { Priority } from "@niugh-internal/todo-api-client";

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
