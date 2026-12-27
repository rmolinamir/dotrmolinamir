# sidebar

2026-12-27 — Base UI migration follow-up; upstream wrapper and consumer mapping.

## Changed

Replace all local Slot usages with useRender and mergeProps; convert popup-state selectors and tooltip composition.

## Left alone

Keep custom expanded/collapsed data-state, sizing, class names, and application behavior.

## Behavior changes

No intentional state or activation change.

## Verify by hand

Toggle sidebar, check collapsed labels and hover actions, tab through application items, and test mobile sheet.
