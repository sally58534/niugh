"use client";

import { Priority, TodoGETStatusEnum } from "@niugh-internal/todo-api-client";

export type TodoFilterState = {
  status: TodoGETStatusEnum;
  priority: Priority | "all";
  search: string;
};

type TodoFiltersBarProps = {
  filters: TodoFilterState;
  onChange: (filters: TodoFilterState) => void;
};

export function TodoFiltersBar({ filters, onChange }: TodoFiltersBarProps) {
  return (
    <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
      <input
        value={filters.search}
        onChange={(event) =>
          onChange({
            ...filters,
            search: event.target.value
          })
        }
        placeholder="Search todos"
        className="rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
      />

      <select
        value={filters.status}
        onChange={(event) =>
          onChange({
            ...filters,
            status: event.target.value as TodoGETStatusEnum
          })
        }
        className="rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="all">All tasks</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
      </select>

      <select
        value={filters.priority}
        onChange={(event) =>
          onChange({
            ...filters,
            priority: event.target.value as Priority | "all"
          })
        }
        className="rounded-2xl border border-zinc-200 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
      >
        <option value="all">All priorities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
    </div>
  );
}
