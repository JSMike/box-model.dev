# BOX-70: Add a cross-platform RSD runtime theme provider

<!-- Metadata -->

| Field      | Value                                           |
| ---------- | ----------------------------------------------- |
| Status     | backlog                                         |
| Owner      | TBD                                             |
| Complexity | high                                            |
| Created    | 2026-08-02                                      |
| Source     | Consuming app architecture review               |
| External   |                                                 |
| Blocks     |                                                 |
| Blocked-by |                                                 |
| Priority   | high                                            |

> Drafted locally as BOX-67; renumbered on 2026-12-29 because Toy Box had already published
> references to its own BOX-67.

## Summary

Define and implement a controlled cross-platform theme provider/controller for `@box-model/rsd`.
It should use StyleX variables and `css.createTheme()` to provide the runtime equivalent of the Web
library's CSS-custom-property cascade on both web and React Native, including consistent updates
through a component subtree.

The likely React API is a provider/hook plus immutable theme definitions—not a mutable global
singleton. Applications own persisted preference and platform appearance adapters; the design
system owns theme registration, validation, token application, and presentational consumption.

## Acceptance Criteria

- [ ] The Web CSS custom-property/theme cascade and existing RSD StyleX token/theme behavior are
      inventoried, including gaps in root application, nested scope, runtime switching, and SSR.
- [ ] A documented theme contract maps generated design tokens to named RSD themes without manually
      duplicating token values or allowing components to branch on theme names.
- [ ] A controlled provider applies a selected theme across web/native subtrees and supports nested
      overrides where React Strict DOM/StyleX can do so predictably.
- [ ] Runtime theme changes update all descendants consistently without application remounts,
      stale mixed themes, avoidable flashes, or server-hydration mismatches.
- [ ] System appearance observation and preference persistence are injected application concerns;
      the design-system package does not access storage, accounts, synchronization, or a backend.
- [ ] Components continue to consume semantic tokens through StyleX and remain presentational.
- [ ] Theme definitions pass contrast/token validation, and Web/RSD stories demonstrate equivalent
      supported themes and nested-scope behavior.
- [ ] Next.js SSR/hydration and Expo native runtime tests cover initial theme and live updates.

## Open Design Questions

- Which theme modes are first-class at launch: named themes, light/dark, system, or a combination?
- Does StyleX theme application support every required nested-scope behavior on both current web and
  native targets, or are documented platform boundaries needed?
- Should system appearance be a small optional Box Model adapter package or exclusively an
  application-shell responsibility?
- How should theme choice be serialized/versioned by consumers without coupling Box Model to their
  persistence implementation?

## Related Work

- BOX-57: default theme/token WCAG AA contrast
- BOX-62: theme-aware surface/shadow tokens
- BOX-69: RSD/Web composition alignment
