# tooltip

2026-12-27 — Base UI migration follow-up; upstream wrapper and consumer mapping.

## Changed

Remove asChild and delayDuration shims; use provider delay and per-trigger delay. Use stock Vega popup animation classes and omit the redundant Radix delayed-open selectors.

## Left alone

Preserve 200 ms global delay and 150 ms window-control delay; retain tooltip content, position and arrow.

## Behavior changes

Per-trigger delay replaces nested providers; popup animations use the stock Base UI state selectors.

## Verify by hand

Hover and focus window controls, theme and taskbar buttons; test Escape, rapid traversal, delay and popup position.
