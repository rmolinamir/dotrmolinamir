# input

2026-12-27 — upstream Base UI registry / mapping; follow-up cleanup.

## Changed

Use the registry's InputPrimitive, preserving existing classes and native input props. Keep the stock React 19 function wrapper. Adapt BlockNote's explicit forwardRef requirement only at the integration boundary, with an upstream source comment.

## Left alone

The existing BlockNote component overrides and shared Input styling remain unchanged.

## Behavior changes

Base UI Field integration is now available.

## Verify by hand

Type, focus, disable, and exercise the BlockNote editor input.
