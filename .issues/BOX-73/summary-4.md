# Session 4

**Date:** 2026-12-30

**Prompt/Ask:** Convert the RSD package check to TypeScript and run it with `tsx`.

## Completed

- `libs/rsd/scripts/verify-package.ts` replaces the `.mjs` version and runs with `tsx`. What it
  checks did not change.
- `rsd:typecheck` also covers the script, through the new `typecheck-scripts` target and
  `tsconfig.scripts.json`. The script is not in `tsconfig.lib.json`, because the library build
  generates its type declarations from that file.

## Good to know

- `tsx` resolves imports that Node rejects, such as `./button` without an extension. The script
  therefore loads the built package in a separate plain Node process.

## Current Status

- In **review**.

## Verification

- `verify-package`, `typecheck`, `lint` and `test` pass for `rsd`.
- The old and the new version agree on a healthy package and on 10 broken ones: wrong or missing
  exports, dropped `sideEffects`, an empty or wrong stylesheet, web code in the native sources, an
  import without an extension, a leftover repository import, development JSX and a missing type.
- `typecheck` fails on a type error planted in the script.
- A combined run over all projects fails in `rsd-app:build-lib` and in the Next.js placeholder test
  (BOX-76). `main` fails the same way without this change.
