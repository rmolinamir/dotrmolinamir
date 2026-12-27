# tabs

2026-12-27 — Base UI wrapper mapping; forward orientation to the primitive.

## Changed

Forward orientation to Tabs.Root as well as the styling attribute. Add a vertical tab regression test.

## Left alone

Taskbar tab activation, active styles and custom close controls.

## Behavior changes

Vertical tabs now use vertical keyboard navigation. Base UI defaults to manual activation; no override added.

## Verify by hand

Use arrow keys in horizontal and vertical tab lists, activate with Enter or Space, and verify the taskbar tab close control.
