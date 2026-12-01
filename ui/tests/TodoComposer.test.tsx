import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TodoComposer } from "@/components/todos/TodoComposer";

function setup(result = true) {
  const onSubmit = vi.fn().mockResolvedValue(result);
  render(<TodoComposer loading={false} onSubmit={onSubmit} />);
  return { onSubmit, user: userEvent.setup() };
}

describe("TodoComposer", () => {
  it("submits the entered values", async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByPlaceholderText("Prepare portfolio demo"), "Revise chapter 3");
    await user.type(screen.getByPlaceholderText("Add a short note about this task"), "exam prep");
    await user.selectOptions(screen.getByRole("combobox"), "HIGH");
    await user.click(screen.getByRole("button", { name: "Add todo" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Revise chapter 3",
      description: "exam prep",
      dueDate: "",
      priority: "HIGH"
    });
  });

  it("clears the form after a successful save", async () => {
    const { user } = setup(true);
    const title = screen.getByPlaceholderText("Prepare portfolio demo");

    await user.type(title, "Call the bank");
    await user.click(screen.getByRole("button", { name: "Add todo" }));

    expect(title).toHaveValue("");
  });

  it("keeps the input when saving fails", async () => {
    const { user } = setup(false);
    const title = screen.getByPlaceholderText("Prepare portfolio demo");

    await user.type(title, "Call the bank");
    await user.click(screen.getByRole("button", { name: "Add todo" }));

    expect(title).toHaveValue("Call the bank");
  });

  it("does not submit without a title", async () => {
    const { onSubmit, user } = setup();

    await user.click(screen.getByRole("button", { name: "Add todo" }));

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("disables the button while saving", () => {
    render(<TodoComposer loading onSubmit={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Saving..." })).toBeDisabled();
  });
});
