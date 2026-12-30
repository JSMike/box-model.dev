const HEADING = 'h1, h2, h3, h4, h5, h6, [role="heading"]';

/**
 * Name a native dialog after its slotted heading, or after an explicit label.
 *
 * `aria-labelledby` IDs cannot leave the shadow root, so the heading is referenced as an element.
 * `aria-label` repeats its text for browsers and test tools that do not read element references.
 */
export function nameOverlay(
  dialog: HTMLDialogElement | undefined,
  headingSlot: HTMLSlotElement | undefined,
  label: string
) {
  if (!dialog) return;

  const slotted = headingSlot?.assignedElements({ flatten: true }) ?? [];
  const heading = slotted
    .map((element) =>
      element.matches(HEADING) ? element : element.querySelector(HEADING)
    )
    .find((element) => element !== null);
  const sources = label ? [] : heading ? [heading] : slotted;
  const name =
    label ||
    sources
      .map(({ textContent }) => textContent)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

  dialog.ariaLabelledByElements = sources.length ? sources : null;
  if (name) {
    dialog.setAttribute('aria-label', name);
  } else {
    dialog.removeAttribute('aria-label');
  }
}
