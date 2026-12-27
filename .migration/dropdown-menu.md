# dropdown-menu

2026-12-27 — Base UI migration follow-up; upstream wrapper and consumer mapping.

## Changed

Remove asChild shim; migrate theme, taskbar and Storybook triggers to render.

## Left alone

Keep popup positioning, menu items, grouping and existing menu actions.

## Behavior changes

Checkbox and radio items use Base UI defaults (do not close automatically); no behavior override added.

## Verify by hand

Open start, clock and theme menus with mouse and keyboard; verify focus return, submenu navigation and outside dismissal.
