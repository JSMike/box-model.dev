# Session 20

**Date:** 2026-09-04

**Prompt/Ask:** Implement a consuming app's approved review remediation while retaining its RSD
integration.

## Completed

- Reopened BOX-22 for native packaging repair; prior scaffold/Storybook acceptance is preserved.
- Added react-native conditional exports for the root and every public component/subpath alias.
  Native TS/TSX sources preserve the real react-strict-dom native runtime; web-compiled exports
  and stylesheet exports remain unchanged. Excluded tests/stories/web overrides from native copy.
- Bumped package to 0.0.2 and added native-export existence/boundary checks to package verification.
- Built and packed the full artifact for the consuming app. No registry publication.

## Current Status

Submitted for **review**. Native rendering is verified at the real RSD/native-runtime boundary with
RN host/platform doubles in the consuming app, not on physical devices. Original user-owned BOX-57/66/67 (now BOX-57/69/70) and
token changes were preserved; the artifact reflects the current upstream working tree.

## Plan Coverage / Files Changed

- `libs/rsd/vite.config.ts` — native source packaging and exports.
- `libs/rsd/package.json` — version 0.0.2.
- `libs/rsd/scripts/verify-package.mjs` — native export checks, retaining standalone web consumer gate.
- BOX-22 plan/issue/session and issue index.

## Verification

- `NX_DAEMON=false npx nx run rsd:build-lib` passed.
- `node libs/rsd/scripts/verify-package.mjs` passed (native exports and standalone TypeScript/Vite CSS consumer).
- `NX_DAEMON=false npx nx run-many --targets=lint,test --projects=rsd --parallel=2` passed, including dependencies.
- The consuming app's native export check passed using actual installed root/subpath exports:
  Card/Button/Input render native host types, roles, square edges, button presses, and text input.
- Its web production build and Android/iOS Metro exports passed with the new archive.
- Archive SHA-256: `e6572be28489ea0820b6d0f9e83334e7b7517a620efb2b420a1fd017fc345c84`.

## Next Steps

External review and Android/iOS visual, focus, accessibility, and interaction checks in supported
device environments. Do not equate native exports or host doubles with device acceptance.
