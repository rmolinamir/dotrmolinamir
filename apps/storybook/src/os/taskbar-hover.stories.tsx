import { SidebarProvider, SidebarTrigger } from "@acme/ui/components/sidebar";
import { ThemeMenu } from "@acme/ui/components/theme";
import { TooltipProvider } from "@acme/ui/components/tooltip";
import {
  TabStrip,
  TabStripClose,
  TabStripList,
  TabStripTab,
  TabStripTabTrigger,
} from "@acme/ui/os/tab-strip";
import {
  Taskbar,
  taskbarControlHoverClassName,
  TaskbarItem,
  TaskbarLink,
} from "@acme/ui/os/taskbar";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";

const meta = {
  title: "OS/Taskbar hover",
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

function HoverControls({ dark = false }: { dark?: boolean }) {
  return (
    <div className={dark ? "dark" : "light"}>
      <div
        aria-hidden
        className="bg-accent text-accent-foreground dark:bg-accent/50 size-1"
        data-testid="accent-reference"
      />
      <Taskbar>
        <TaskbarItem variant="icon" aria-label="Start">
          OS
        </TaskbarItem>
        <TaskbarLink href="#profile">Profile</TaskbarLink>
        <TabStrip defaultValue="doom">
          <TabStripList>
            <TabStripTab>
              <TabStripTabTrigger value="doom">Doom</TabStripTabTrigger>
              <TabStripClose />
            </TabStripTab>
          </TabStripList>
        </TabStrip>
        <TooltipProvider>
          <SidebarProvider defaultOpen={false}>
            <ThemeMenu className={taskbarControlHoverClassName} />
            <SidebarTrigger
              className={taskbarControlHoverClassName}
              label="Manage applications"
            />
          </SidebarProvider>
        </TooltipProvider>
      </Taskbar>
    </div>
  );
}

export const Light: Story = {
  render: () => <HoverControls />,
  play: async ({ canvasElement }) => {
    const { userEvent } = await import("vitest/browser");
    const canvas = within(canvasElement);
    const reference = getComputedStyle(canvas.getByTestId("accent-reference"));
    const background = reference.backgroundColor;
    const foreground = reference.color;

    const start = canvas.getByRole("button", { name: "Start" });
    const link = canvas.getByRole("link", { name: "Profile" });
    await userEvent.hover(canvas.getByRole("tab", { name: "Doom" }));
    const close = canvas.getByRole("button", { name: "Close Tab" });
    const theme = canvas.getByRole("button", { name: "Toggle theme" });
    const sidebar = canvas.getByRole("button", { name: "Manage applications" });
    for (const control of [close, start, link, theme, sidebar]) {
      await userEvent.hover(control);
      await waitFor(() => {
        expect(getComputedStyle(control).backgroundColor).toBe(background);
        expect(getComputedStyle(control).color).toBe(foreground);
      });
    }
  },
};

export const Dark: Story = {
  ...Light,
  render: () => <HoverControls dark />,
};
