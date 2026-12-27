import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@acme/ui/components/select";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";

const games = [
  { label: "Shareware Doom", value: "doom1" },
  { label: "Freedoom I", value: "freedoom1" },
  { label: "Freedoom II", value: "freedoom2" },
] as const;

const meta = {
  title: "Components/Select",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const GamePicker: Story = {
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Select game" });
    await userEvent.click(trigger);
    const body = within(document.body);
    const listbox = await body.findByRole("listbox");
    const selected = within(listbox).getByRole("option", {
      name: "Shareware Doom",
    });
    const label = within(selected).getByText("Shareware Doom");
    const indicator = selected.querySelector("svg");

    await waitFor(() => {
      const triggerRect = trigger.getBoundingClientRect();
      const listRect = listbox.getBoundingClientRect();
      expect(
        listRect.top >= triggerRect.bottom - 1 ||
          listRect.bottom <= triggerRect.top + 1,
      ).toBe(true);
      expect(indicator).not.toBeNull();
      if (!indicator) throw new Error("Missing selected item indicator");
      expect(label.getBoundingClientRect().right).toBeLessThanOrEqual(
        indicator.getBoundingClientRect().left,
      );
    });

    await userEvent.click(
      within(listbox).getByRole("option", { name: "Freedoom II" }),
    );
    await waitFor(() =>
      expect(within(trigger).getByText("Freedoom II")).toBeVisible(),
    );
  },
  render: () => (
    <div className="w-64">
      <Select defaultValue="doom1" items={games}>
        <SelectTrigger
          aria-label="Select game"
          className="w-full font-mono uppercase"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          alignItemWithTrigger={false}
          className="font-mono uppercase"
        >
          {games.map(({ label, value }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  ),
};
