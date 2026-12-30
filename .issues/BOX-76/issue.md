# BOX-76: Finish package and test command cleanup

<!-- Metadata -->

| Field      | Value             |
| ---------- | ----------------- |
| Status     | backlog           |
| Owner      | TBD               |
| Complexity | medium            |
| Created    | 2026-12-29        |
| Source     | reviews of BOX-73 |
| External   |                   |
| Blocks     |                   |
| Blocked-by |                   |
| Priority   | medium            |

## Summary

Small packaging and tooling gaps remain after the Nx 23 migration.

## Acceptance Criteria

- [ ] The packaged RSD library exports `tokens.stylex`, or its documentation limits it to source use
- [ ] The RSD React peer range matches React Strict DOM, which requires React 19
- [ ] `@box-model/web` types resolve under TypeScript's `NodeNext`
- [ ] `npx nx run-many -t test` passes. The Next.js example's placeholder test cannot load its
      configuration, then cannot resolve or compile the RSD sources. It also fails before BOX-73.
- [ ] The React typings check in `libs/web` does not time out when other projects run beside it
