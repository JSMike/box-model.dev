# Session 1

Date: 2026-10-15

## Request

The user requested local @box-model/rsd consumption in the new Toy Box application and authorized changes to the library as needed. Web is the immediate target; native platforms remain a future target.

## Completed

- Added source package entrypoints and component subpath exports; added the missing root export to the generated library package configuration.
- Standardized component imports on the checked-in generated `src/tokens.stylex.ts`. The previous imports referenced an ignored build-only copy; `tokens:build` and `tokens:build-lib` also disagreed about the copy destination. Both now update the root snapshot used by source consumers.
- Isolated URL opening behind web/default and `.native.ts` modules, removing unconditional React Native imports from Button and Link in web builds.
- Prevented disabled link-style Buttons from retaining an actionable href and made ordinary Buttons explicitly type=button.
- Added Input and Select semantic control props needed for visible labels and help text; Input also supports name, autocomplete, maximum length, invalid state and keyboard handling.
- Updated source-consumption documentation and token-generation guidance.

## Files changed

- `libs/rsd/package.json`, `libs/rsd/vite.config.ts`: source and built root exports.
- `libs/rsd/src/*/*.tsx`: normalized token imports; Button/Link platform handling; Input/Select props.
- `libs/rsd/src/utils/linking.ts`, `linking.native.ts`: platform URL helpers.
- `libs/tokens/project.json`: consistent RSD token copy destination.
- RSD README/AI-README and token AI-README: documentation.
- `.issues/BOX-71/*`, `.issues/index.md`: tracking.

## Verification

Toy Box consumes the local source using its own dependencies. `pnpm check` passed: TypeScript, 16 application/room/WebSocket tests, and both production bundles. T3 browser interactions verified the shared RSD controls, labels, selection, mobile layouts and game flows. The source/token styles were extracted successfully, including RSD's runtime styles.

`git diff --check` passed. Full upstream Nx builds/tests and native/Expo execution were not run because this checkout does not have its dependency tree installed. The generated-package root export and token build target changes were inspected; broad pre-existing BOX-39/BOX-41 audits remain open.

## Status and next steps

Status: review. No commits or staging. Review together with ../toy-box.app; the app intentionally links this working tree. After installing this repository's dependencies, use its normal Nx checks for wider component/native validation. User acceptance is required before marking this issue done.
