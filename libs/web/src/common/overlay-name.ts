import type { LitElement, ReactiveController } from 'lit';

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

  hostConnected() {
    window.addEventListener('resize', this.onResize);
  }

  hostDisconnected() {
    window.removeEventListener('resize', this.onResize);
  }

  hostUpdated() {
    this.update();
  }

  /** Media queries can swap one heading for another. */
  private readonly onResize = () => {
    if (this.host.renderRoot?.querySelector('dialog')?.open) this.update();
  };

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
    const headings = slotted
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .filter(isHeading);
    // Every heading is hidden until the overlay opens. After that, a hidden one beats no name.
    const heading =
      headings.filter(isExposed).find(text) ??
      headings.find(text) ??
      headings[0];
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

function isHeading(element: Element) {
  // With another role, such as `tab`, an `h2` is not a heading to assistive technology.
  const roles = element.getAttribute('role')?.toLowerCase();
  const [role] = roles?.match(/\S+/) ?? [];
  return role ? role === 'heading' : /^h[1-6]$/.test(element.localName);
}

/** Whether assistive technology gets the heading. */
function isExposed(heading: Element) {
  if (
    heading.closest('[aria-hidden="true" i]') ||
    getComputedStyle(heading).visibility === 'hidden'
  ) {
    return false;
  }
  // `display: contents` leaves no box to check, so look at the one around it.
  let box: Element | null = heading;
  while (box && getComputedStyle(box).display === 'contents') {
    box = box.parentElement;
  }
  // Test environments without layout may not have it.
  return box?.checkVisibility?.() ?? true;
}

function text(element: Element) {
  const label = element.getAttribute('aria-label')?.trim();
  return (label || element.textContent || '').replace(/\s+/g, ' ').trim();
}
