---
'@box-model/web': patch
---

Give buttons, links, toggles, toolbars and close controls one focus indicator: a ring in
`--box-model-focus-ring` with a gap in `--box-model-focus-shadow`. It stands out on dark surfaces and
colored banners, where the old ring and glow did not.

- Text fields and selects use a solid ring in `--box-model-border-focus`, and an outline in
  forced-colors mode.
- `button-box` and `link-box` show the ring for keyboard focus only, not after a click. Both keep it
  when they are `aria-disabled`, because Tab still reaches them.
- `button-box` and `wysiwyg-box` still take their color from `--box-model-primary-focus-ring`.
- The `theme.focus-ring` mixin applies the shared ring elsewhere.
