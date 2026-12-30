# BOX-73: Reconcile BoxModel branches after the Toy Box work

<!-- Metadata -->

| Field      | Value        |
| ---------- | ------------ |
| Status     | review       |
| Owner      | Agent        |
| Complexity | medium       |
| Created    | 2026-12-29   |
| Source     | user-request |
| External   | Toy Box      |
| Blocks     |              |
| Blocked-by |              |
| Priority   | high         |

## Summary

Library changes made while building Toy Box lived only on saved WIP branches, while `rsd` carried
the Nx 23 migration and uncommitted token and packaging work. Combine them into one branch as the
base for further design system work.

## Acceptance Criteria

- [x] Toy Box's library changes, the `terminal-box` fix and the pending local work are combined
- [x] Colliding issue numbers are resolved with a note of the old number
- [x] Library, app and Toy Box builds pass, with failures compared against a baseline
- [x] Application-specific `DiceFace` stays out of the library (moved to Toy Box)
- [ ] The branch is accepted and landed

## Issue numbers

| Was                      | Now    | Topic                            |
| ------------------------ | ------ | -------------------------------- |
| BOX-65 (Toy Box)         | BOX-71 | Local RSD consumption in Toy Box |
| BOX-65 (terminal branch) | BOX-72 | `terminal-box` natural height    |
| BOX-66 (local, unpushed) | BOX-69 | RSD composition parity           |
| BOX-67 (local, unpushed) | BOX-70 | RSD runtime theming              |

BOX-65 stays the Nx 23 migration. BOX-66 to BOX-68 keep the meanings Toy Box's documents cite.
