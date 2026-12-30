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
  return typeof document === 'undefined' ? null : deepActiveElement(document);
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
  // Tab reaches a guard instead of leaving the page. In between, the browser keeps its own order.
  const [start, end] = [doc.createElement('span'), doc.createElement('span')];
  for (const guard of [start, end]) {
    guard.tabIndex = 0;
    guard.setAttribute('aria-hidden', 'true');
    guard.style.position = 'fixed';
    guard.addEventListener('focus', ({ relatedTarget }) => {
      const { panel } = modals.at(-1)!;
      // Focus also gets here from the browser's own controls.
      const fromPanel = panel.contains(relatedTarget as Element | null);
      focusEdge(panel, fromPanel === (guard === start));
    });
  }

  const isolateTop = () => {
    start.remove();
    end.remove();
    modals.at(-1)?.panel.before(start);
    modals.at(-1)?.panel.after(end);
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
    } else if (event.key === 'Tab' && !panel.contains(doc.activeElement)) {
      // Clicking the backdrop can leave focus on the page body. Tab continues from the panel.
      panel.focus({ preventScroll: true });
    }
  };

  const close = (modal: Modal) => {
    const wasTop = modals.at(-1) === modal;
    modals.splice(modals.indexOf(modal), 1);
    // A modal opened from this one can no longer return focus here.
    for (const other of modals) {
      if (!other.opener?.isConnected) other.opener = modal.opener;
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
  '[contenteditable]:not([contenteditable="false"], [tabindex]), :is(audio, video)[controls]:not([tabindex])';

/** Focus the first or last element in the panel that accepts it. */
function focusEdge(panel: HTMLElement, last: boolean) {
  const elements = descendants(panel).filter(
    (element) => element.tabIndex >= 0 || element.matches(misreported)
  );
  if (last) elements.reverse();
  for (const element of elements) {
    // Tab enters a group of radios at the checked one.
    const target =
      elements.find(
        (other) =>
          isRadio(element) &&
          isRadio(other) &&
          other.checked &&
          other.name === element.name &&
          other.form === element.form
      ) ?? element;
    target.focus();
    if (deepActiveElement(panel.ownerDocument) === target) return;
  }
  panel.focus();
}

function descendants(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>('*')).flatMap(
    (element) => [
      element,
      ...(element.shadowRoot ? descendants(element.shadowRoot) : []),
    ]
  );
}

function deepActiveElement(root: DocumentOrShadowRoot): Element | null {
  const active = root.activeElement;
  return (active?.shadowRoot && deepActiveElement(active.shadowRoot)) ?? active;
}

function isRadio(element: Element): element is HTMLInputElement {
  return element.matches('input[type="radio"]');
}
