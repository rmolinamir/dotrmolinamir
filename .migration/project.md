# project

2026-12-27 — Base UI migration follow-up (original migration: #88).

## Changed

Completed the remaining primitive and composition migration using the official shadcn Base UI wrappers and migration skill, using the upstream Base UI component source and Vega style map as the baseline. Keep project theme tokens and desktop-specific composition separate from the stock UI components. Removed the custom Slot helper. Updated application consumers and added regression coverage. No dependency or lockfile changes were required.

## Left alone

Native Label, Card, Kbd, Skeleton, custom Timer, and cmdk Command (including its transitive Radix dependencies). The BlockNote-only Input adapter isolates its React 18/19 compatibility contract from shared UI.

## Behavior changes

Tabs default to manual activation; menu checkbox/radio items default to remaining open. No overrides were added. See the component reports for tooltip and link behavior.

## Verify by hand

Run pnpm dependencies:check, pnpm check, pnpm typecheck, pnpm test and pnpm build. Verify the desktop's menus, taskbar, launchers, focus restoration and BlockNote editor in a browser. Local network access was unavailable; CI is the automated verification source. Exact generated base-vega registry output was not available; compared against upstream commit 7d685c2bd1f478c9227ccf762c5724d98d15bbcd and its style-vega.css. Stock style drift in Button, Badge, Card, Toggle and Skeleton was corrected; menu markers removed using the default menuColor transformer rules. Shared Input was restored to the pre-adapter Base UI wrapper at the user's request. The sidebar, custom OS wrappers, theme tokens, and command/form integrations remain project-specific. This is a source-based comparison, not a CLI-generated golden-pair verification.
