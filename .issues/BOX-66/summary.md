# BOX-66 — Completed

Accepted by the user with the Toy Box dice updates on 2026-10-16.

Added the reusable RSD `DiceFace` component: conventional SVG pips for values one through six, a dash for unrolled/invalid values, square token-styled surfaces, three sizes, accessible labels and decorative mode. Public root/subpath exports, Storybook stories, MDX documentation and focused component specifications accompany it. SVG is embedded as an image data URI; the host must support SVG images.

Toy Box consumes the source for Box-Zee and Box Bluff rolls, bids, selections, previews and reveals. Its PostCSS include list extracts the component styles. Interaction state and game rules remain in the consumer.

Verification: Toy Box's typecheck, nine test targets and three production builds passed. Four desktop/phone Playwright cases verified styled SVG images, keyboard/touch selection, held dice, turn permissions, private hands and challenge reveals; browser inspection covered all six faces and the 320px picker layout. Formatting and diff checks passed.

Standalone upstream Vitest/Storybook/Nx validation was unavailable because the checkout has no installed dependencies. Native rendering is not claimed; browser source consumption is the verified and accepted scope. The implementation is committed alongside Toy Box issue TOY-5.
