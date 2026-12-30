# Changelog

All notable changes to `@box-model/web` are documented here.

This project follows [Semantic Versioning](https://semver.org/). While the package is below 1.0,
minor releases may include breaking public API changes. Patch releases preserve compatibility
within the current minor release.

## 0.0.2 - Unreleased

### Added

- `label` on `dialog-box` and `drawer-box` sets an accessible name when there is no visible heading.

### Changed

- Buttons, links, toggles, toolbars and close controls share one focus indicator: a ring in
  `--box-model-focus-ring` with a gap in `--box-model-focus-shadow`. It stands out on dark surfaces
  and colored banners, where the old ring and glow did not. Text fields and selects use a solid ring
  in `--box-model-border-focus`. The `theme.focus-ring` mixin applies the shared one elsewhere.
  `button-box` and `wysiwyg-box` still take their color from `--box-model-primary-focus-ring`.
- `button-box` and `link-box` show the ring for keyboard focus only, not after a click.
- The margin layer has a slightly lighter background and dark text in both themes. This affects the
  default `banner-box`, `theme.box-model-margin-container` and `--box-model-margin-*`.

### Fixed

- Name `dialog-box` and `drawer-box` after their heading. They opened without an accessible name
  ([#4](https://github.com/JSMike/box-model.dev/issues/4)).
- Raise the contrast of default banner text, danger text and the downward `stat-box` trend to WCAG
  AA. `--box-model-text-danger` is much lighter in the dark theme.
- Keep the focus ring on `aria-disabled` buttons and links, which Tab still reaches, and show a focus
  outline on text fields and selects in forced-colors mode.
- Let `terminal-box` use its natural host height by default so it retains its minimum surface
  height without overflowing stacked layouts. Consumers can continue to opt into a fixed or
  percentage height through their own styles.
- Raise the contrast of the warning and danger colors so text on alerts, banners, tags, toasts and
  status icons meets WCAG AA.

## 0.0.1 - 2026-07-26

Initial public release of Box Model UI's Lit-based, framework-agnostic web component library.

### Components

- Feedback and status: `alert-box`, `badge-box`, `banner-box`, `loading-box`, `progress-box`,
  `skeleton-box`, `stat-box`, `status-icon-box`, `tag-box`, and `toast-box`
- Forms and actions: `button-box`, `checkbox-group-box`, `close-control-box`, `input-box`,
  `link-box`, `radio-group-box`, `select-box`, `textarea-box`, `toolbar-box`, and `wysiwyg-box`
- Layout and content: `card-box`, `columns-box`, `divider-box`, `list-box`, `markdown-box`,
  `table-box`, `terminal-box`, and `terminal-line-box`
- Overlays: `dialog-box`, `dialog-footer-box`, `dialog-header-box`, `drawer-box`,
  `drawer-header-box`, and `tooltip-box`

### Included

- Root and per-component ESM registration entrypoints
- TypeScript declarations and global `HTMLElementTagNameMap` entries
- Opt-in React, Preact, and Solid JSX declarations
- A standards-based Custom Elements Manifest with typed properties, attributes, events, slots,
  CSS parts, and CSS custom properties
- Sass themes, design tokens, utility classes, and public mixins
- A packaged Agent Skill with component composition and styling guidance
