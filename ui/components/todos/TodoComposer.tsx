"use client";

import { type FormEvent, useState } from "react";
import { Priority } from "@niugh-internal/todo-api-client";

import { emptyTodoForm, type TodoFormValues } from "./todo-form";

type TodoComposerProps = {
  loading: boolean;
  onSubmit: (values: TodoFormValues) => Promise<boolean>;
};

export function TodoComposer({ loading, onSubmit }: TodoComposerProps) {
  const [form, setForm] = useState<TodoFormValues>(emptyTodoForm);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const wasSuccessful = await onSubmit(form);

    if (wasSuccessful) {
      setForm(emptyTodoForm);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Title</label>
        <input
          required
          value={form.title}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              title: event.target.value
            }))
          }
          className="w-full rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="Prepare portfolio demo"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              description: event.target.value
            }))
          }
          className="w-full rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          placeholder="Add a short note about this task"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Priority</span>
          <select
            value={form.priority}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                priority: event.target.value as Priority
              }))
            }
            className="w-full rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block font-medium">Due date</span>
          <input
            type="date"
            value={form.dueDate}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                dueDate: event.target.value
              }))
            }
            className="w-full rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-900"
      >
        {loading ? "Saving..." : "Add todo"}
      </button>
    </form>
  );
}
