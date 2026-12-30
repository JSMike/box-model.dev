# Session 3

**Date:** 2026-12-30

**Prompt/Ask:** Convert the accessibility checker to TypeScript and run it with `tsx`.

## Completed

- `tools/storybook-a11y` is TypeScript and runs with `tsx`, like the Web generators. It uses the
  types from Playwright, axe and Storybook. What it checks did not change.
- The folder is an Nx project, so `lint` and `typecheck` cover it.

## Good to know

- `tsx` wraps named functions in a `__name` helper. Playwright sends functions to the page as text,
  where that helper does not exist, so `newPage` defines it.
- Nx replaces an inferred `typecheck` with an `echo` when a tsconfig sets `noEmit`. The project
  defines the target itself and sets `cwd`. Without it, `tsc` reads the root `tsconfig.json`, which
  lists no files, and always passes.

## Current Status

- In **review**.

## Verification

- `test-a11y` gives the same numbers as before: 194 Web states with 198 Tab stops and 22 overlays,
  121 RSD states with 116 stops and 11 overlays.
- All 18 planted defects are reported and the 3 healthy cases pass, as before.
- `typecheck` fails on a type error planted in either file.

## Next Steps

- `libs/rsd/scripts/verify-package.mjs` could move to TypeScript the same way.
