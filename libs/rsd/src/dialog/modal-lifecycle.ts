// Browser adapter. Native bundlers resolve modal-lifecycle.native.ts.
export function activateModal(panel: HTMLElement, onClose: () => void) {
  const doc = panel.ownerDocument;
  const previousFocus = doc.activeElement as HTMLElement | null;
  const previousOverflow = doc.body.style.overflow;
  const background: Array<[HTMLElement, boolean]> = [];
  const overlay = panel.parentElement!;
  // Keep the dialog inside its current tree, including an element in fullscreen.
  // Inert siblings at each level prevent interaction with the rest of the page.
  for (
    let node: Element = overlay;
    node.parentElement;
    node = node.parentElement
  ) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node && sibling instanceof HTMLElement) {
        background.push([sibling, sibling.inert]);
        sibling.inert = true;
      }
    }
    if (node.parentElement === doc.body) break;
  }
  doc.body.style.overflow = 'hidden';
  panel.focus({ preventScroll: true });

  const focusable = () =>
    Array.from(
      panel.querySelectorAll<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex]',
      ),
    ).filter(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(':disabled') &&
        !element.closest('[inert]') &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility !== 'hidden',
    );
  const keydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    } else if (event.key === 'Tab') {
      const elements = focusable();
      const first = elements[0];
      const last = elements.at(-1);
      if (!first) {
        event.preventDefault();
        panel.focus();
      } else if (
        event.shiftKey &&
        (doc.activeElement === first || doc.activeElement === panel)
      ) {
        event.preventDefault();
        last!.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };
  doc.addEventListener('keydown', keydown, true);
  return () => {
    doc.removeEventListener('keydown', keydown, true);
    for (const [element, inert] of background) element.inert = inert;
    doc.body.style.overflow = previousOverflow;
    if (previousFocus?.isConnected)
      previousFocus.focus({ preventScroll: true });
  };
}
