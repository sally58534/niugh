import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TodoList } from "@/components/todos/TodoList";

import { todos } from "./fixtures";

function setup(overrides: Partial<Parameters<typeof TodoList>[0]> = {}) {
  const props = {
    todos,
    loading: false,
    saving: false,
    onToggle: vi.fn().mockResolvedValue(undefined),
    onDelete: vi.fn().mockResolvedValue(undefined),
    onSaveEdit: vi.fn().mockResolvedValue(true),
    ...overrides
  };

  render(<TodoList {...props} />);
  return { props, user: userEvent.setup() };
}

const card = (title: string) => screen.getByText(title).closest("article")!;

describe("TodoList", () => {
  it("shows a loading message", () => {
    setup({ loading: true });
    expect(screen.getByText("Loading todos...")).toBeInTheDocument();
  });

  it("shows an empty state", () => {
    setup({ todos: [] });
    expect(screen.getByText(/No todos yet/)).toBeInTheDocument();
  });

  it("renders title, priority and due date", () => {
    setup();
    const first = within(card("Submit database assignment"));

    expect(first.getByText("HIGH")).toBeInTheDocument();
    expect(first.getByText("Due: Dec 5, 2026")).toBeInTheDocument();
    expect(within(card("Send invoice to client")).getByText("Due: No due date")).toBeInTheDocument();
  });

  it("toggles completion", async () => {
    const { props, user } = setup();

    await user.click(within(card("Send invoice to client")).getByRole("checkbox"));

    expect(props.onToggle).toHaveBeenCalledWith(todos[1]);
  });

  it("deletes a todo after confirmation", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const { props, user } = setup();

    await user.click(within(card("Submit database assignment")).getByRole("button", { name: "Delete" }));

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("Submit database assignment"));
    expect(props.onDelete).toHaveBeenCalledWith("todo-1");
  });

  it("keeps the todo when deletion is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const { props, user } = setup();

    await user.click(within(card("Submit database assignment")).getByRole("button", { name: "Delete" }));

    expect(props.onDelete).not.toHaveBeenCalled();
  });

  it("edits a todo inline", async () => {
    const { props, user } = setup();

    await user.click(within(card("Submit database assignment")).getByRole("button", { name: "Edit" }));
    const titleInput = screen.getByDisplayValue("Submit database assignment");
    await user.clear(titleInput);
    await user.type(titleInput, "Submit final assignment");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(props.onSaveEdit).toHaveBeenCalledWith("todo-1", {
      title: "Submit final assignment",
      description: "Upload ER diagram to the portal",
      dueDate: "2026-12-05",
      priority: "HIGH"
    });
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });

  it("discards edits on cancel", async () => {
    const { props, user } = setup();

    await user.click(within(card("Submit database assignment")).getByRole("button", { name: "Edit" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(props.onSaveEdit).not.toHaveBeenCalled();
    expect(screen.getByText("Submit database assignment")).toBeInTheDocument();
  });
});
