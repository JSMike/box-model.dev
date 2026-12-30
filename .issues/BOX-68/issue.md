# BOX-68 — RSD Button refs and dialog-trigger accessibility

Status: review

Toy Box's Room menu uses a custom-styled button because the shared Button
cannot receive its focus ref or dialog-trigger ARIA props. Allow consumers to
use the standard variants with a typed `buttonRef` and `aria-haspopup`,
`aria-expanded`, `aria-controls`, `aria-label` and `aria-describedby` props.

Derive the types from RSD. Keep link behavior and styling unchanged; buttonRef
applies only when a button is rendered. An explicit ref prop supports both
React and Preact/compat without relying on React 19's ref-as-prop behavior.

Verify real menu focus return and header layout through the Toy Box consumer.
Preserve existing variant names and unrelated components.

Implemented and verified in Toy Box's React and Preact/compat menu flows.
See summary-1.md and summary-2.md for evidence and verification limits.
Pending user acceptance.

Follow-up: the user prefers box-model.dev's quieter header navigation to a
filled secondary button. Add a `navigation` treatment using the site's semantic
text, background and border tokens: underlined text at rest, transparent fill,
regular weight, subtle hover feedback and visible keyboard focus. Preserve a
44 px default tap target and existing button/link semantics.
