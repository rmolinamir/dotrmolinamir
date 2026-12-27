# input

2026-12-27 — upstream Base UI registry / mapping; follow-up cleanup.

## Changed

Use the registry's InputPrimitive, preserving existing classes and native input props. Mirror BlockNote's explicit forwardRef implementation for React 18/19 compatibility and document the reason in the shared Input. Remove the redundant editor-only adapter.

## Left alone

The existing BlockNote component overrides and shared Input styling remain unchanged.

## Behavior changes

Base UI Field integration is now available.

## Verify by hand

Type, focus, disable, and exercise the BlockNote editor input.
