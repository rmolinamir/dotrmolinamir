# project

2026-12-27 — Base UI migration follow-up (original migration: #88).

## Changed

Completed the remaining primitive and composition migration using the official shadcn Base UI wrappers and migration skill, retaining the existing classes and themes. Removed the custom Slot helper. Updated application consumers and added regression coverage. No dependency or lockfile changes were required.

## Left alone

Native Label, Card, Kbd, Skeleton, custom Timer, and cmdk Command (including its transitive Radix dependencies). The shared Input now mirrors BlockNote's explicit forwardRef implementation, so the separate editor adapter is no longer needed.

## Behavior changes

Tabs default to manual activation; menu checkbox/radio items default to remaining open. No overrides were added. See the component reports for tooltip and link behavior.

## Verify by hand

Run pnpm dependencies:check, pnpm check, pnpm typecheck, pnpm test and pnpm build. Verify the desktop's menus, taskbar, launchers, focus restoration and BlockNote editor in a browser. Local network access was unavailable; CI is the automated verification source. Exact generated base-vega registry output was not available; changes follow the published Base UI wrapper source, preserving local styling.
