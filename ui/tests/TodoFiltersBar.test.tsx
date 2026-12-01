import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  TodoFiltersBar,
  type TodoFilterState
} from "@/components/todos/TodoFiltersBar";

const initial: TodoFilterState = { status: "all", priority: "all", search: "" };

function setup() {
  const onChange = vi.fn();
  render(<TodoFiltersBar filters={initial} onChange={onChange} />);
  const [status, priority] = screen.getAllByRole("combobox");
  return { onChange, status, priority };
}

describe("TodoFiltersBar", () => {
  it("passes the search text up", () => {
    const { onChange } = setup();

    fireEvent.change(screen.getByPlaceholderText("Search todos"), {
      target: { value: "invoice" }
    });

    expect(onChange).toHaveBeenCalledWith({ ...initial, search: "invoice" });
  });

  it("changes the status filter", () => {
    const { onChange, status } = setup();

    fireEvent.change(status!, { target: { value: "completed" } });

    expect(onChange).toHaveBeenCalledWith({ ...initial, status: "completed" });
  });

  it("changes the priority filter", () => {
    const { onChange, priority } = setup();

    fireEvent.change(priority!, { target: { value: "HIGH" } });

    expect(onChange).toHaveBeenCalledWith({ ...initial, priority: "HIGH" });
  });
});
