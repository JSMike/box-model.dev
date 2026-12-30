# Session 1

**Date:** 2026-12-29

**Prompt/Ask:** Bring the BoxModel repository up to date with changes made from Toy Box, then focus
on improving the core design system.

## Completed

- Combined `rsd`, its uncommitted work, Toy Box's library line (`d259c58`) and the `terminal-box`
  fix (`d58da99`) on `integrate/toy-box-sync`.
- Fixed `tokens:build` on fresh checkouts; it copied into a git-ignored folder that did not exist.
- Fixed the RSD Alert and Banner stories, which had crashed since the initial commit because `html`
  was never imported.
- Corrected a stale token import path in the RSD guide.

## Current Status

- Submitted for **review**. Not pushed or landed.

## Files Changed

- `libs/tokens/project.json` - create the ignored output folder before copying.
- `libs/rsd/src/alert/alert.stories.tsx`, `libs/rsd/src/banner/banner.stories.tsx` - import `html`.
- `libs/rsd/AI-README.md` - token import path.
- `.issues/` - renumbered issues, index and this record.

## Verification

- Lint and typecheck pass in every project that defines them. RSD tests: 38 of 38.
- Web tests: 92 of 93 in the full run. The React typings check exceeds its 5 s limit on a busy
  machine; its file passes 7 of 7 alone in three runs. The merge does not touch it.
- Web axe checks pass for 30 stories in light and dark themes.
- `rsd:verify-package`, Next.js and Vite builds pass. Expo exports for Android and iOS pass; nothing
  was run on a device.
- All 38 RSD stories render without errors. Dialog traps focus, closes on Escape and restores focus.
- Toy Box `738dcb1` against this source: boundaries, typecheck and builds pass. Its remaining test
  failures also occur with its original library revision: an intermittent room privacy test, a flaky signaling
  test, and slow Putt Party tests that pass with a longer time limit.

## Findings For Follow-up

- RSD Drawer does not move focus inside, close on Escape or restore focus, unlike Dialog.
- `rsd:build-lib` emits development-only `jsxDEV` calls when `NODE_ENV` is `development` or `test`.
  An archive already in use by a consumer has this problem. `verify-package` does not detect it.
- The packaged RSD library does not export `tokens.stylex`; only the source package does.
- The default Banner's white text on `#b08354` is 3.38:1, below WCAG AA. BOX-57 fixed only the
  warning and danger surfaces.
- RSD has no automated accessibility check, and 21 components have no unit test.

## Next Steps

- Accept and land the branch, then choose the first design system improvement.
