// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Launcher } from "../os/launcher";
import { TaskbarLink } from "../os/taskbar";
import { Button } from "./button";
import { Input } from "./input";
import { Tabs, TabsList, TabsTrigger } from "./tabs";
import { Toggle } from "./toggle";
import { Tooltip, TooltipProvider, TooltipTrigger } from "./tooltip";

afterEach(cleanup);

it("forwards the Input ref and keeps native input behavior", () => {
  const ref = createRef<HTMLInputElement>();
  render(<Input aria-label="Name" ref={ref} />);
  const input = screen.getByRole("textbox", { name: "Name" });
  expect(ref.current).toBe(input);
  fireEvent.change(input, { target: { value: "Robert" } });
  expect(ref.current?.value).toBe("Robert");
});

it("exposes Base UI pressed state on Toggle", () => {
  render(<Toggle>Bold</Toggle>);
  const toggle = screen.getByRole("button", { name: "Bold" });
  expect(toggle.hasAttribute("data-pressed")).toBe(false);
  fireEvent.click(toggle);
  expect(toggle.hasAttribute("data-pressed")).toBe(true);
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
});

it("keeps button actions and native link semantics separate", () => {
  const onClick = vi.fn();
  render(
    <TooltipProvider>
      <Button onClick={onClick}>Action</Button>
      <Tooltip>
        <TooltipTrigger render={<TaskbarLink href="/profile" />}>
          Profile
        </TooltipTrigger>
      </Tooltip>
      <Launcher render={<a href="/about" />}>About</Launcher>
    </TooltipProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Action" }));
  expect(onClick).toHaveBeenCalledOnce();
  expect(screen.getByRole("link", { name: "Profile" }).getAttribute("href")).toBe(
    "/profile",
  );
  expect(screen.getByRole("link", { name: "About" }).getAttribute("href")).toBe(
    "/about",
  );
});

it("forwards vertical tab orientation to the primitive", () => {
  render(
    <Tabs defaultValue="first" orientation="vertical">
      <TabsList>
        <TabsTrigger value="first">First</TabsTrigger>
        <TabsTrigger value="second">Second</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe(
    "vertical",
  );
});
