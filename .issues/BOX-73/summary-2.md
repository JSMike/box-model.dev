# Session 2

**Date:** 2026-12-29

**Prompt/Ask:** Merge the relevant Toy Box changes and keep dice out of the design system.

## Completed

- Removed `DiceFace` from the library (BOX-66, session 3). Toy Box takes it over in TOY-52.

## Current Status

- In **review**, proposed for `main`. Toy Box must land TOY-52 before it uses this revision.

## Files Changed

- `libs/rsd/src/dice-face/`, `libs/rsd/src/index.ts` - component and export removed.
- `.issues/BOX-66/`, `.issues/index.md` - record the move.

## Verification

- RSD and shared app lint, typecheck and tests pass, as does `rsd:verify-package`. RSD tests are now
  31 of 31; the 7 removed tests covered `DiceFace`. The RSD Storybook builds.
- Toy Box with its own `DiceFace` against this revision: boundaries, typecheck and all 7 builds pass,
  as do 40 desktop and phone browser runs covering the dice games, Shut the Box and game rules. In
  its unit tests only the room privacy test fails, as it does with the original library revision.

## Next Steps

- Land TOY-52, then this branch. Choose the first design system improvement.
