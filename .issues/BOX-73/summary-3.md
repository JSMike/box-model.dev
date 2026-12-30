# Session 3

**Date:** 2026-12-29

**Prompt/Ask:** Review the combined branch, fix what the reviews find and merge it.

## Completed

- Three independent reviews of the full change against `main`. Their confirmed problems are fixed:
  - Open dialogs share one stack. Escape closes the top one and the page recovers in any closing
    order. Before, closing two dialogs could leave the page inert (BOX-67).
  - Dialog keeps Tab inside with radio groups, a trailing summary or editable region, and after a
    backdrop click. Autofocused controls keep focus, and body scroll styles survive.
  - A disabled Select can no longer be focused through its label.
  - The packaged root types resolve, under both `Bundler` and `NodeNext` (BOX-22).
  - RSD always builds with production JSX. `verify-package` renders the result, so it catches a
    development build.
  - `rsd-app:build-lib` works on a fresh checkout.
  - React Native is an optional peer, and React Strict DOM 0.0.54 is accepted.
- Logged the remaining findings as BOX-74 (accessibility and tests), BOX-75 (native gaps) and BOX-76
  (package and test commands).

## Current Status

- In **review**, ready to land on `main`.

## Verification

- `npx nx run-many -t lint,typecheck,test,build-lib,verify-package -p rsd,rsd-app` passes. RSD has 38
  tests, 7 of them new. The Dialog and Select tests fail on the previous code.
- Chromium: Tab and Shift+Tab order, stacked dialogs, backdrop clicks, focus return and scroll styles.
- Toy Box against this revision: checks, builds and browser runs, listed in TOY-52. Its room privacy
  test fails intermittently, also with the original library.
- The Next.js example's placeholder test fails, as it does on `main` (BOX-76).
- Native behavior was not checked on a device.

## Next Steps

- BOX-74 is the suggested first design system improvement.
