"use client";

import { useCallback, useMemo, useState } from "react";

import type { AuthUser, Todo } from "@niugh-internal/todo-api-client";

import { AlertBanner } from "@/components/ui/AlertBanner";

import { TodoComposer } from "./TodoComposer";
import { TodoFiltersBar, type TodoFilterState } from "./TodoFiltersBar";
import { TodoList } from "./TodoList";
import type { TodoFormValues } from "./todo-form";
import {
  useCreateTodo,
  useDeleteTodo,
  useTodos,
  useUpdateTodo
} from "@/lib/hooks/useTodos";

type TodoDashboardProps = {
  user: AuthUser;
  onLogout: () => void;
};

export function TodoDashboard({ user, onLogout }: TodoDashboardProps) {
  const {
    trigger: triggerCreateTodo,
    isMutating: createTodoLoading,
    error: createTodoErrorMessage
  } = useCreateTodo();

  const {
    trigger: triggerUpdateTodo,
    isMutating: updateTodoLoading,
    error: updateTodoErrorMessage
  } = useUpdateTodo();

  const { trigger: triggerDeleteTodo, error: deleteTodoErrorMessage } =
    useDeleteTodo();

  const [filters, setFilters] = useState<TodoFilterState>({
    status: "all",
    priority: "all",
    search: ""
  });

  const {
    mutate: triggerTodos,
    data: { items: todos } = { items: [] },
    error: todoErrorMessage,
    isLoading: todosLoading
  } = useTodos({
    status: filters.status === "all" ? undefined : filters.status,
    priority: filters.priority === "all" ? undefined : filters.priority,
    search: filters.search || undefined
  });

  const formLoading = useMemo(
    () => createTodoLoading || updateTodoLoading,
    [createTodoLoading, updateTodoLoading]
  );

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const completedCount = useMemo(
    () => todos?.filter((todo) => todo.completed).length,
    [todos]
  );

  const resetMessages = () => {
    setSuccessMessage(null);
  };

  const refreshTodos = useCallback(
    async () => await triggerTodos(),
    [triggerTodos]
  );

  const handleCreateTodo = async (values: TodoFormValues) => {
    try {
      await triggerCreateTodo({
        title: values.title,
        description: values.description || undefined,
        dueDate: values.dueDate ? new Date(values.dueDate) : null,
        priority: values.priority
      });

      setSuccessMessage("Todo created successfully.");
      await refreshTodos();
      return true;
    } catch (error) {
      console.log("Error creating todo:", error);
      return false;
    }
  };

  const handleToggleTodo = async (todo: Todo) => {
    resetMessages();

    try {
      await triggerUpdateTodo({
        id: todo.id,
        updateTodoRequest: {
          completed: !todo.completed
        }
      });

      triggerTodos();
    } catch (error) {
      console.log("Error toggling todo:", error);
    }
  };

  const handleSaveEdit = async (todoId: string, values: TodoFormValues) => {
    resetMessages();

    try {
      await triggerUpdateTodo({
        id: todoId,
        updateTodoRequest: {
          title: values.title,
          description: values.description || undefined,
          dueDate: values.dueDate ? new Date(values.dueDate) : null,
          priority: values.priority
        }
      });

      setSuccessMessage("Todo updated successfully.");
      await refreshTodos();
      return true;
    } catch (error) {
      console.log("Error updating todo:", error);
      return false;
    }
  };

  const handleDeleteTodo = async (todoId: string) => {
    resetMessages();

    try {
      await triggerDeleteTodo({ id: todoId });
      setSuccessMessage("Todo deleted successfully.");
      await refreshTodos();
    } catch (error) {
      console.log("Error deleting todo:", error);
    }
  };

  const errorMessage = useMemo(() => {
    if (todoErrorMessage) {
      return todoErrorMessage instanceof Error
        ? todoErrorMessage.message
        : "An error occurred while fetching todos.";
    }
    if (updateTodoErrorMessage) {
      return updateTodoErrorMessage instanceof Error
        ? updateTodoErrorMessage.message
        : "An error occurred while updating a todo.";
    }

    if (createTodoErrorMessage) {
      return createTodoErrorMessage instanceof Error
        ? createTodoErrorMessage.message
        : "An error occurred while creating a todo.";
    }

    if (deleteTodoErrorMessage) {
      return deleteTodoErrorMessage instanceof Error
        ? deleteTodoErrorMessage.message
        : "An error occurred while deleting a todo.";
    }

    return null;
  }, [
    todoErrorMessage,
    updateTodoErrorMessage,
    createTodoErrorMessage,
    deleteTodoErrorMessage
  ]);

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="rounded-3xl bg-linear-to-r from-zinc-900 to-zinc-700 p-6 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.2em] text-zinc-300">
            Portfolio project
          </p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold sm:text-4xl">Todo Hub</h1>
              <p className="mt-2 max-w-2xl text-sm text-zinc-200 sm:text-base">
                Keep your tasks organized with a route-based Next.js frontend
                and a typed API client.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm backdrop-blur">
              <p>Total tasks: {todos.length}</p>
              <p>Completed: {completedCount}</p>
            </div>
          </div>
        </section>

        {errorMessage ? (
          <AlertBanner tone="error" message={errorMessage} />
        ) : null}
        {successMessage ? (
          <AlertBanner tone="success" message={successMessage} />
        ) : null}

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <aside className="space-y-6 rounded-3xl bg-white p-6 shadow-sm dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Signed in as
                </p>
                <h2 className="text-lg font-semibold">{user.email}</h2>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full border border-zinc-200 px-3 py-1 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                Log out
              </button>
            </div>

            <TodoComposer loading={formLoading} onSubmit={handleCreateTodo} />
          </aside>

          <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm dark:bg-zinc-900">
            <TodoFiltersBar filters={filters} onChange={setFilters} />
            <TodoList
              todos={todos}
              loading={todosLoading}
              saving={formLoading}
              onToggle={handleToggleTodo}
              onDelete={handleDeleteTodo}
              onSaveEdit={handleSaveEdit}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
