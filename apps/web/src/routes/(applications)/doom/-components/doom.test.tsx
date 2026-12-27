import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { Doom } from "./doom";

it("opens the game picker below the trigger and displays game labels", async () => {
  render(<Doom />);
  const trigger = screen.getByRole("combobox", { name: "Select Game" });
  const value = trigger.querySelector('[data-slot="select-value"]');
  expect(value?.textContent).toBe("Shareware Doom");

  fireEvent.click(trigger);
  const listbox = await screen.findByRole("listbox");
  const popup = listbox.closest('[data-slot="select-content"]');
  expect(popup?.getAttribute("data-align-trigger")).toBe("false");

  const option = screen.getByRole("option", { name: "Freedoom II" });
  fireEvent.pointerDown(option, { button: 0, pointerType: "mouse" });
  fireEvent.mouseDown(option, { button: 0 });
  fireEvent.pointerUp(option, { button: 0, pointerType: "mouse" });
  fireEvent.mouseUp(option, { button: 0 });
  fireEvent.click(option, { detail: 1 });
  await waitFor(() => expect(value?.textContent).toBe("Freedoom II"));
});
