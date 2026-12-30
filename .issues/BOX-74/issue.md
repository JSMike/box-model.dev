# BOX-74: Close RSD accessibility and test gaps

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
| Priority   | high              |

## Summary

Several RSD components fall short of WCAG AA or of keyboard expectations, and no automated check
would notice. Fix the known problems and add a check that covers every variant.

## Acceptance Criteria

- [ ] Drawer moves focus inside, keeps Tab inside, closes on Escape and restores focus. Dialog's
      `modal-lifecycle` already provides this.
- [ ] Default Banner text meets 4.5:1. White on `#b08354` is 3.38:1 in RSD and Web.
- [ ] Buttons, including `navigation`, show a clear focus indicator on dark surfaces.
- [ ] RSD Markdown, Progress, Select and Stat stories pass axe. They fail for contrast or a missing
      accessible name.
- [ ] Axe runs against RSD stories, and against warning, danger and default feedback variants in both
      libraries. `web:test-a11y` checks only `Canvas` stories, which never show those variants.
- [ ] Changed components have behavior tests, and stories document forwarded ref and ARIA props.
