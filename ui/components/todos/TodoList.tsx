"use client";

import { useState } from "react";

import type { Todo } from "@niugh-internal/todo-api-client";
import { Priority } from "@niugh-internal/todo-api-client";

import { emptyTodoForm, type TodoFormValues } from "./todo-form";

type TodoListProps = {
  todos: Todo[];
  loading: boolean;
  saving: boolean;
  onToggle: (todo: Todo) => Promise<void>;
  onDelete: (todoId: string) => Promise<void>;
  onSaveEdit: (todoId: string, values: TodoFormValues) => Promise<boolean>;
};

function formatDate(value: Date | null) {
  if (!value) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium"
  }).format(value);
}

export function TodoList({
  todos,
  loading,
  saving,
  onToggle,
  onDelete,
  onSaveEdit
}: TodoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<TodoFormValues>(emptyTodoForm);

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingForm({
      title: todo.title,
      description: todo.description ?? "",
      // <input type="date"> wants YYYY-MM-DD
      dueDate: todo.dueDate ? todo.dueDate.toISOString().slice(0, 10) : "",
      priority: todo.priority
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingForm(emptyTodoForm);
  };

  const confirmDelete = (todo: Todo) => {
    if (window.confirm(`Delete "${todo.title}"? This can't be undone.`)) {
      void onDelete(todo.id);
    }
  };

  const handleSave = async (todoId: string) => {
    const wasSuccessful = await onSaveEdit(todoId, editingForm);

    if (wasSuccessful) {
      cancelEditing();
    }
  };

  if (loading) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Loading todos...
      </p>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
        No todos yet. Create your first one from the form on the left.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <article
          key={todo.id}
          className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex gap-3">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => void onToggle(todo)}
                className="mt-1 h-4 w-4"
              />

              <div className="space-y-2">
                {editingId === todo.id ? (
                  <div className="space-y-3">
                    <input
                      value={editingForm.title}
                      onChange={(event) =>
                        setEditingForm((current) => ({
                          ...current,
                          title: event.target.value
                        }))
                      }
                      className="w-full rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <textarea
                      rows={3}
                      value={editingForm.description}
                      onChange={(event) =>
                        setEditingForm((current) => ({
                          ...current,
                          description: event.target.value
                        }))
                      }
                      className="w-full rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={editingForm.priority}
                        onChange={(event) =>
                          setEditingForm((current) => ({
                            ...current,
                            priority: event.target.value as Priority
                          }))
                        }
                        className="rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                      <input
                        type="date"
                        value={editingForm.dueDate}
                        onChange={(event) =>
                          setEditingForm((current) => ({
                            ...current,
                            dueDate: event.target.value
                          }))
                        }
                        className="rounded-xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-lg font-semibold ${
                          todo.completed ? "line-through text-zinc-400" : ""
                        }`}
                      >
                        {todo.title}
                      </h3>
                      <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium dark:bg-zinc-800">
                        {todo.priority}
                      </span>
                    </div>
                    {todo.description ? (
                      <p className="text-sm text-zinc-600 dark:text-zinc-300">
                        {todo.description}
                      </p>
                    ) : null}
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Due: {formatDate(todo.dueDate)}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {editingId === todo.id ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave(todo.id)}
                    className="rounded-full bg-zinc-900 px-3 py-1.5 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-900"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-full border border-zinc-200 px-3 py-1.5 text-sm dark:border-zinc-700"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => startEditing(todo)}
                    className="rounded-full border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDelete(todo)}
                    className="rounded-full border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/40"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
