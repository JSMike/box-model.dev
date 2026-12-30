# BOX-72: Let terminal-box size naturally in stacked layouts

> Recorded as BOX-65 on another branch. Renumbered on 2026-12-29 because BOX-65 is the Nx 23 migration.

<!-- Metadata -->

| Field      | Value                                      |
| ---------- | ------------------------------------------ |
| Status     | review                                     |
| Owner      | Agent                                      |
| Complexity | low                                        |
| Created    | 2026-07-26                                 |
| Source     | Angular CEM example integration            |
| External   |                                            |
| Blocks     | @box-model/web 0.0.2                       |
| Blocked-by |                                            |
| Priority   | medium                                     |

## Summary

Remove the default `height: 100%` constraint from the `terminal-box` host so the component uses its
documented minimum height without overflowing when it follows headings or other content in a
stacked grid item.

## Acceptance Criteria

- [x] `terminal-box` uses natural host height by default while retaining its minimum surface height
- [x] Consumers can still opt into a fixed or percentage host height
- [x] Storybook includes a stacked-content example that demonstrates the corrected layout
- [x] The behavior has focused regression coverage
- [x] `@box-model/web` and its packaged Agent Skill identify the next version as `0.0.2`
- [x] The changelog records the fix as unreleased
- [x] Focused tests, type checking, linting, library build, and package validation pass

## References

- `libs/web/src/terminal/terminal.host.scss`
- `libs/web/src/terminal/terminal.stories.ts`
- Angular CEM example `/box-model`
