# select

2026-12-27 — upstream Base UI registry / mapping; follow-up cleanup.

## Changed

Fix Doom consumer open styling and use a typed Select with a null guard.

## Left alone

Keep shared Select anatomy, game options and engine lifecycle.

## Behavior changes

Null selection does not restart the game.

## Verify by hand

Open and close the game picker, navigate via keyboard, select all three games.
