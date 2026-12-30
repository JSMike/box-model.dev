# BOX-66 — SVG DiceFace for Toy Box

Status: done

> Moved to Toy Box on 2026-12-29. Dice are specific to that application, so `DiceFace` is no longer part of the design system. See [session 3](./summary-3.md).

Accepted with the Toy Box dice update on 2026-10-16: “this is good, commit this”.

Toy Box requests SVG pip artwork instead of numeric die faces in its dice games. Its repository instructions place reusable UI in the local Box Model RSD library.

Add a reusable DiceFace component with conventional one-to-six pips, an unrolled placeholder, square edges, token-based surface/border styling, sizes and accessible/decorative modes. Use RSD markup; embed SVG as image data rather than unsupported SVG JSX. Document the SVG-image platform requirement and validate its browser consumer. No game rules or interaction state belong in this component.

Related: BOX-65 established local RSD source consumption; this is a new visual primitive, not a reopening of that accepted integration.
