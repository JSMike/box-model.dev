# Plan

Covers BOX-74 and [GitHub #4](https://github.com/JSMike/box-model.dev/issues/4), the same naming gap
in the web dialog.

1. Replace the web-only axe script with one checker for both libraries. It covers every story and
   variant, Tab stops and opened overlays. Record the failures on the current code first.
2. Fix shared causes in the tokens: focus colors, the default banner pair and danger text.
3. Give RSD one focus ring, and Drawer the lifecycle Dialog already has.
4. Name the web dialog and drawer after their heading, or an explicit label.
5. Add behavior tests, document forwarded ref and ARIA props, and rerun the same checks.
