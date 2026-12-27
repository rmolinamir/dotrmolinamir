# form

2026-12-27 — Base UI migration follow-up; upstream wrapper and consumer mapping.

## Changed

Replace local Slot in FormControl with render/useRender/mergeProps.

## Left alone

Keep React Hook Form context, error IDs, descriptions and labels; no form-library migration.

## Behavior changes

FormControl now takes render instead of a slotted child; no in-repo consumers found.

## Verify by hand

Render an input with FormControl render, verify label association, focus and aria-invalid.
