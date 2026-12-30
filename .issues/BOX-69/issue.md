# BOX-69: Align RSD composition APIs with Web slot semantics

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

> Drafted locally as BOX-66; renumbered on 2026-12-29 because Toy Box had already published
> references to its own BOX-66.

## Summary

Audit and refactor `@box-model/rsd` component composition so it follows idiomatic React composition
practices while preserving the semantic regions exposed by equivalent `@box-model/web` default and
named slots. Parity means equivalent content roles, ordering, fallback, interaction, and
accessibility—not copying DOM `slot` syntax onto React Native.

This work is broader than BOX-35's missing-component inventory and BOX-41's showcase-screen visual
alignment. It establishes the reusable public composition rules those efforts should follow.

## Acceptance Criteria

- [ ] An inventory maps every public Web component default/named slot and composition affordance to
      its current RSD API, exposing missing, inconsistent, or web-only behavior.
- [ ] An architecture decision defines when RSD uses `children`, named `ReactNode` props, compound
      components/context, or narrowly justified render functions.
- [ ] The chosen conventions cover content ordering, optional/fallback regions, repeated regions,
      action callbacks, ref/style forwarding, controlled state, and platform-specific escape hatches.
- [ ] RSD APIs remain portable through React Strict DOM and React Native; consumers do not need DOM
      `slot` attributes, child inspection by element identity, or fragile cloning to compose regions.
- [ ] Equivalent RSD/Web components expose matching semantics and accessibility while retaining
      technology-appropriate syntax.
- [ ] Existing public RSD consumers receive a documented migration/deprecation path rather than
      unannounced breaking changes.
- [ ] Stories, API documentation, unit/interaction tests, and Next.js/Expo examples demonstrate the
      same composition cases in both libraries.
- [ ] Components remain presentational and do not acquire routing, persistence, networking,
      authentication, or product-domain dependencies.

## Open Design Questions

- Which named slots are best represented by named props versus compound components?
- Should a small shared region vocabulary be standardized across components, or should each API
  remain component-specific?
- Can parity checks be partially generated from the Web custom-elements manifest and RSD TypeScript
  metadata?
- Which existing BOX-35/BOX-41 work should migrate into this issue to avoid parallel incompatible
  API changes?

## Related Work

- BOX-35: missing RSD component parity
- BOX-41: RSD screen/component visual and behavior alignment
- BOX-53/BOX-55: Web component metadata and manifest quality
- BOX-70: cross-platform RSD runtime theming
