# Plan

1. Audit Web theme custom properties, generated tokens, current RSD `defineVars` usage, application
   decorators, and StyleX `createTheme` behavior on web/native.
2. Define the controlled provider/hook, immutable registry, nested-scope, SSR/hydration, and
   application-adapter contracts; explicitly reject storage/backend ownership in the library.
3. Prototype root and nested theme switching in RSD Storybook, Next.js, and Expo using generated
   token definitions.
4. Add contrast/token validation and runtime tests, then migrate components away from any direct
   theme-name conditionals or hard-coded palette choices.
5. Align Web/RSD documentation and examples and publish consumer guidance for preference storage,
   system appearance, and versioned theme selection.

## Verification

- Token-generation determinism and Web/RSD theme parity checks
- RSD provider/hook unit tests and Storybook interaction/accessibility tests
- Next.js SSR/hydration tests with no theme flash or mismatch
- Expo device/emulator tests for initial theme and live updates
- Root and nested-scope visual regression across supported themes
- Dependency-boundary tests proving no storage, account, sync, or backend imports
