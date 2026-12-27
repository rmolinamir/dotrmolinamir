# button

2026-12-27 — Base UI migration follow-up; upstream wrapper and consumer mapping.

## Changed

Use ButtonPrimitive for actions; remove the custom Slot branch. Practice navigation uses buttonVariants on Link, and taskbar social links use a styled native anchor.

## Left alone

Preserve the variant and size API, use the upstream Vega classes, and keep native links semantically links.

## Behavior changes

Link activation retains native link semantics rather than role=button.

## Verify by hand

Tab to practice links and social links; open them with Enter and test disabled actions.
