# BOX-77: Close remaining tooltip and modal a11y gaps

<!-- Metadata -->

| Field      | Value             |
| ---------- | ----------------- |
| Status     | backlog           |
| Owner      | TBD               |
| Complexity | medium            |
| Created    | 2026-12-29        |
| Source     | reviews of BOX-74 |
| External   |                   |
| Blocks     |                   |
| Blocked-by |                   |
| Priority   | medium            |

## Summary

BOX-74 and its reviews found these gaps outside its scope. Its checker does not report them.

## Acceptance Criteria

- [ ] RSD Tooltip shows its text on hover and on keyboard focus, or is replaced. It only sets
      `aria-label` on a `span`: nothing appears, and ARIA does not allow a name on that role.
- [ ] The `tooltip-box` examples use triggers that Tab can reach. A status icon and a plain `span`
      cannot open the tooltip from the keyboard.
- [ ] Page content that mounts while an RSD Dialog or Drawer is open stays inert until it closes
- [ ] `test-a11y` opens tooltips and checks them
