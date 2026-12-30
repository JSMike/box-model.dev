import type { LitElement, ReactiveController } from 'lit';

const HEADING =
  ':is(h1, h2, h3, h4, h5, h6):not([role="none"], [role="presentation"]), [role="heading"]';

/** `label` is the explicit accessible name. */
type OverlayHost = LitElement & { label: string };

/**
 * Names the native dialog in a component after its slotted heading, or after an explicit label.
 *
 * `aria-labelledby` IDs cannot leave the shadow root, so the heading is referenced as an element.
 * `aria-label` repeats its text for browsers and test tools that do not read element references.
 */
export class OverlayName implements ReactiveController {
  /** Frameworks edit or replace a heading inside its wrapper without a `slotchange`. */
  private changes?: MutationObserver;

  constructor(
    private readonly host: OverlayHost,
    private readonly headingSlot: string
  ) {
    host.addController(this);
  }

  hostUpdated() {
    this.update();
  }

  /** Call when the heading slot changes, and after opening: then hidden headings can be told apart. */
  update() {
    const { renderRoot, label } = this.host;
    const dialog = renderRoot.querySelector('dialog');
    const slotted =
      renderRoot
        .querySelector<HTMLSlotElement>(`slot[name="${this.headingSlot}"]`)
        ?.assignedElements({ flatten: true }) ?? [];

    // Not a field initializer: servers construct the component without a MutationObserver.
    this.changes ??= new MutationObserver(() => this.update());
    this.changes.disconnect();
    for (const element of slotted) {
      this.changes.observe(element, {
        attributes: true,
        characterData: true,
        childList: true,
        subtree: true,
      });
    }

    const explicit = label?.trim();
    const headings = slotted.flatMap((element) =>
      element.matches(HEADING)
        ? [element]
        : Array.from(element.querySelectorAll(HEADING))
    );
    const exposed = headings.filter(
      (element) =>
        !element.closest('[aria-hidden="true"]') &&
        (element.checkVisibility?.() ?? true)
    );
    const heading = exposed.find(text) ?? headings.find(text) ?? headings[0];
    const name =
      explicit ||
      (heading ? text(heading) : slotted.map(text).join(' ').trim());

    if (!dialog) return;
    // The reference would win over an explicit label.
    dialog.ariaLabelledByElements = heading && !explicit ? [heading] : null;
    if (name) {
      dialog.setAttribute('aria-label', name);
    } else {
      dialog.removeAttribute('aria-label');
    }
  }
}

function text(element: Element) {
  const label = element.getAttribute('aria-label')?.trim();
  return (label || element.textContent || '').replace(/\s+/g, ' ').trim();
}
