// Browser adapter. Native bundlers resolve modal-lifecycle.native.ts.
interface Modal {
  panel: HTMLElement;
  onClose: () => void;
  /** Receives focus again when the modal closes. */
  opener: Element | null;
}

const stacks = new WeakMap<Document, ReturnType<typeof createStack>>();

/** The element to return focus to. Read it before the modal's children mount and autofocus. */
export function getOpener(): Element | null {
  return typeof document === 'undefined' ? null : document.activeElement;
}

export function activateModal(
  panel: HTMLElement,
  onClose: () => void,
  opener: Element | null
) {
  const doc = panel.ownerDocument;
  let stack = stacks.get(doc);
  if (!stack) stacks.set(doc, (stack = createStack(doc)));
  return stack.open({ panel, onClose, opener });
}

// Page state belongs to all open modals together, so they can close in any order.
function createStack(doc: Document) {
  /** Topmost last. Only that modal handles keys and stays interactive. */
  const modals: Modal[] = [];
  const inertBefore = new Map<HTMLElement, boolean>();
  let unlockScroll = () => {};

  const isolateTop = () => {
    for (const [element, inert] of inertBefore) element.inert = inert;
    inertBefore.clear();
    // Keep the modal inside its current tree, including an element in fullscreen.
    // Inert siblings at each level prevent interaction with the rest of the page.
    let node: Element | null | undefined = modals.at(-1)?.panel.parentElement;
    for (; node?.parentElement; node = node.parentElement) {
      for (const sibling of node.parentElement.children) {
        if (sibling !== node && sibling instanceof HTMLElement) {
          inertBefore.set(sibling, sibling.inert);
          sibling.inert = true;
        }
      }
      if (node.parentElement === doc.body) break;
    }
  };

  const keydown = (event: KeyboardEvent) => {
    const { panel, onClose } = modals.at(-1)!;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    } else if (event.key === 'Tab') {
      const stops = tabStops(panel);
      const first = stops[0];
      const last = stops.at(-1);
      // Clicking the backdrop can leave focus on the page body.
      const outside =
        doc.activeElement === panel || !panel.contains(doc.activeElement);
      const active = deepActiveElement(doc);
      if (!first || !last) {
        event.preventDefault();
        panel.focus();
      } else if (event.shiftKey && (outside || sameTabStop(active, first))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || sameTabStop(active, last))) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const close = (modal: Modal) => {
    const wasTop = modals.at(-1) === modal;
    modals.splice(modals.indexOf(modal), 1);
    // A modal opened from this one can no longer return focus here.
    for (const other of modals) {
      if (modal.panel.contains(other.opener)) other.opener = modal.opener;
    }
    if (!modals.length) {
      doc.removeEventListener('keydown', keydown, true);
      unlockScroll();
    }
    isolateTop();
    if (!wasTop) return;
    if (modal.opener?.isConnected) {
      (modal.opener as HTMLElement).focus({ preventScroll: true });
    }
    const top = modals.at(-1);
    if (top && !top.panel.contains(doc.activeElement)) {
      top.panel.focus({ preventScroll: true });
    }
  };

  return {
    open(modal: Modal) {
      if (!modals.length) {
        doc.addEventListener('keydown', keydown, true);
        unlockScroll = lockScroll(doc.body.style);
      }
      // Effects run child first, so a modal nested in this one may already be open.
      const nested = modals.findIndex(({ panel }) =>
        modal.panel.contains(panel)
      );
      modals.splice(nested < 0 ? modals.length : nested, 0, modal);
      isolateTop();
      if (nested < 0 && !modal.panel.contains(doc.activeElement)) {
        modal.panel.focus({ preventScroll: true });
      }
      return () => close(modal);
    },
  };
}

function lockScroll(style: CSSStyleDeclaration) {
  const previous = ['overflow-x', 'overflow-y'].map(
    (property) =>
      [
        property,
        style.getPropertyValue(property),
        style.getPropertyPriority(property),
      ] as const
  );
  style.setProperty('overflow', 'hidden');
  return () => {
    style.removeProperty('overflow');
    for (const [property, value, priority] of previous) {
      if (value) style.setProperty(property, value, priority);
    }
  };
}

/** Tab reaches these, although browsers can report a `tabIndex` of -1 for them. */
const misreported =
  '[contenteditable]:not([contenteditable="false"]), audio[controls], video[controls]';

/** Elements that Tab visits in the panel, in order. */
function tabStops(panel: HTMLElement) {
  const elements = focusable(panel);
  const order = ({ tabIndex }: HTMLElement) =>
    tabIndex > 0 ? tabIndex : Number.MAX_SAFE_INTEGER;
  return elements
    .filter(
      (element) =>
        !isRadio(element) ||
        element.checked ||
        !elements.some(
          (other) =>
            isRadio(other) && other.checked && sameTabStop(other, element)
        )
    )
    .sort((a, b) => order(a) - order(b));
}

function focusable(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('*')).flatMap(
    (element) => [
      ...(isFocusable(element) ? [element] : []),
      ...(element.shadowRoot ? focusable(element.shadowRoot) : []),
    ]
  );
}

function isFocusable(element: HTMLElement) {
  return (
    element.matches(
      `button, a[href], input, select, textarea, summary, iframe, [tabindex], ${misreported}`
    ) &&
    (element.tabIndex >= 0 ||
      (element.matches(misreported) && !element.hasAttribute('tabindex'))) &&
    !element.matches(':disabled') &&
    !element.closest('[inert]') &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== 'hidden'
  );
}

function deepActiveElement(root: DocumentOrShadowRoot): Element | null {
  const active = root.activeElement;
  return active?.shadowRoot ? deepActiveElement(active.shadowRoot) : active;
}

/** Tab visits a group of radios with the same name only once. */
function sameTabStop(a: Element | null, b: Element) {
  if (a === b) return true;
  if (!isRadio(a) || !isRadio(b)) return false;
  return a.name !== '' && a.name === b.name && a.form === b.form;
}

function isRadio(element: Element | null): element is HTMLInputElement {
  return !!element?.matches('input[type="radio"]');
}
