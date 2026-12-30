# Plan

1. Inventory Web slots/composition behavior and current RSD props/children across all equivalent
   components; reconcile overlap with BOX-35 and BOX-41 before implementation.
2. Write an architecture decision and migration policy for `children`, named region props, compound
   components, callbacks, refs, styles, and platform escape hatches.
3. Prove the rules on structurally different components such as Card, Banner/Alert, form groups,
   Dialog/Drawer, List, and Tooltip before a library-wide refactor.
4. Refactor remaining components in reviewable groups while preserving compatibility or providing
   explicit deprecations/codemods.
5. Align Web/RSD stories and docs, add semantic/accessibility contract tests, and document the
   canonical composition guide for future components.

## Verification

- Web custom-elements-manifest versus RSD public-API inventory
- Shared semantic/accessibility scenarios for every equivalent composition region
- RSD unit/Storybook interaction tests and Web component tests
- Next.js and Expo native examples at representative viewport/device sizes
- Package build/type/lint/test and public-export compatibility checks
- Migration fixtures or codemod tests for every changed public API
