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

  fireEvent.click(screen.getByRole("option", { name: "Freedoom II" }));
  await waitFor(() => expect(value?.textContent).toBe("Freedoom II"));
});
