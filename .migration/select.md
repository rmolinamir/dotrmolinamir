# select

2026-12-27 — upstream Base UI registry / mapping; follow-up cleanup.

## Changed

Fix Doom consumer open styling and use a typed Select with a null guard. Supply an items mapping for label resolution, disable item-to-trigger overlap for this picker, reserve enough trigger width for the labels and indicator, and use an opaque popup with consistent option typography. Add a game picker regression test.

## Left alone

Keep the shared Select anatomy and default item alignment, game options and engine lifecycle.

## Behavior changes

Null selection does not restart the game.

## Verify by hand

Open and close the game picker, navigate via keyboard, select all three games.
