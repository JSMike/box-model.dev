# BOX-75: Close native gaps in RSD components

<!-- Metadata -->

| Field      | Value             |
| ---------- | ----------------- |
| Status     | backlog           |
| Owner      | TBD               |
| Complexity | high              |
| Created    | 2026-12-29        |
| Source     | reviews of BOX-73 |
| External   |                   |
| Blocks     |                   |
| Blocked-by |                   |
| Priority   | medium            |

## Summary

Packaged native exports now reach React Native, where some components do not work as they do on the
web. Reviews found these with the native runtime and host doubles; none was checked on a device.

## Acceptance Criteria

- [ ] Select can be opened and changed on native, or is documented as web only
- [ ] A native Button with `href` ignores `onClick`, as documented and as on the web
- [ ] Dialog scrolls long content on native, and a tap inside the panel does not dismiss it
- [ ] `@box-model/rsd/styles` resolves to an empty module on native instead of a CSS file
- [ ] The results are confirmed on Android and iOS devices or emulators
