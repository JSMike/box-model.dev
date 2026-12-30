# Session 2

**Date:** 2026-12-30

**Prompt/Ask:** Review the BOX-74 and GitHub #4 work, fix what the reviews find and open a pull
request.

## Completed

- RSD Dialog and Drawer no longer predict which controls Tab visits. Every review found another case
  where the prediction was wrong. A guard at each end of the panel catches Tab, and the browser keeps
  its own order in between.
- RSD modals: the last one opened is on top, focus returns to the page when one modal replaces
  another, Escape calls the committed `onClose`, and both work inside a shadow root.
- Web `dialog-box` and `drawer-box`: the name follows a heading that changes while open and ignores
  hidden or presentational headings and blank labels. A server can construct both.
- Focus rings stay visible on `aria-disabled` controls, in unpadded RSD cards, and on fields in
  forced-colors mode.
- The checker also tries boolean controls, reports errors thrown while rendering, fails when Tab
  cannot reach a control, walks overlays in both directions, and checks contrast in open RSD modals.

## Reviews

Three independent reviews per round. Round 3 was a fresh review of the whole change.

| Model            | Round 1 (`5bbc9c2`) | Round 2 (`5d17060`) | Round 3 (`d965b92`) |
| ---------------- | ------------------- | ------------------- | ------------------- |
| gpt-6.3-astra    | 7                   | 7                   | 7                   |
| claude-fable-5-2 | 8                   | 7                   | 8                   |
| gemini-4-neon    | 7.5                 | 7                   | 7                   |

gpt-6.3-astra then checked only the fixes for round 3 (`cb455b6`) and gave 7.5. It confirmed the
modal stacking, focus return, Escape, focus rings and contrast fixes, and found eight smaller gaps.
Five are fixed in a last commit that no reviewer has seen:

- A heading hidden with `aria-hidden` or CSS no longer names a web overlay, and a blank `aria-label`
  or `role` on a heading no longer hides its text.
- Tab wraps in an RSD modal inside a closed shadow root.
- The checker no longer accepts a text field as part of a radio group, or selected text in an email
  or number field as a focus indicator.

Not changed, with the reason:

- Positive `tabindex` in an RSD modal: not supported on `main` either.
- Tab visits an iframe at the edge of a modal twice. Everything stays reachable.
- A heading in another component's shadow root does not name the web overlays. The docs say to set
  `label`.
- The overlay name observer stays on after a disconnect. It keeps the name right when the overlay is
  attached again, and holds nothing that outlives the overlay.
- After closing an RSD modal in a closed shadow root, focus goes to the component that holds the root,
  not to the button inside it.
- A `<slot>` with buttons between the controls of an RSD modal that is itself in a shadow root: those
  buttons are not tried when Tab wraps. Too unusual for the extra code.
- Wrapping takes about 220 ms with 1,600 disabled radios at the edge of a modal. Not a realistic
  form, and 2,000 rows of enabled ones take 4 ms.
- The checker rejects an overlay named by a heading with only an icon and an `aria-label`. No story
  has one, and it fails loudly instead of hiding a problem.
- The manifest generator misreads a `;` inside a quoted value. No source has one.

## Current Status

- In **review**.

## Verification

- `test-a11y`: 194 Web states with 198 Tab stops and 22 overlays, 121 RSD states with 116 stops and
  11 overlays. A reviewer ran the round 3 checker against `main`: 115 Web and 137 RSD failures. The
  numbers in session 1 come from an earlier checker.
- The checker reports all 18 defects planted in copies of the built Storybooks.
- In Chrome, Tab reaches the same controls in an RSD drawer as in a native `<dialog>` for 21 of 22
  kinds of content. The exception is a positive `tabindex`.
- `lint`, `typecheck`, `test`, `build-lib` and `verify-package` pass. The Next.js and Vite examples
  and the Expo Android and iOS bundles build.
- Not checked: native devices (BOX-75), Firefox, Safari, and a real screen reader.

## Next Steps

- BOX-77: tooltips, content that mounts behind an open modal, and contrast on less common layers.
- BOX-78: the Next.js example builds but renders an empty page, also before this work.
