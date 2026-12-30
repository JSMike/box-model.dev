# BOX-78: Next.js example renders an empty page

<!-- Metadata -->

| Field      | Value             |
| ---------- | ----------------- |
| Status     | backlog           |
| Owner      | TBD               |
| Complexity | low/medium        |
| Created    | 2026-12-30        |
| Source     | reviews of BOX-74 |
| External   |                   |
| Blocks     |                   |
| Blocked-by |                   |
| Priority   | high              |

## Summary

The production build of `box-model-rsd-nextjs` succeeds, but its home page has no content. It was
already so before BOX-74. The app shell's `SafeAreaView` probably resolves to a native component,
and `src/lib/codegenNativeComponent.ts` replaces those with one that renders nothing.

## Acceptance Criteria

- [ ] The home page shows the shared app in the production build and in development
- [ ] An automated check fails when the page is empty
