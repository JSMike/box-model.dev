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

  const updateStack = () => {
    modals.forEach(({ panel }, depth) => {
      // The overlays share a z-index of 1000, so a later one could open behind an earlier one.
      const overlay = panel.parentElement;
      if (overlay) overlay.style.zIndex = depth ? `${1000 + depth}` : '';
    });
    start.remove();
    end.remove();
    modals.at(-1)?.panel.before(start);
    modals.at(-1)?.panel.after(end);
    for (const [element, inert] of inertBefore) element.inert = inert;
    inertBefore.clear();
    // Keep the modal inside its current tree, including an element in fullscreen.
    // Inert siblings at each level prevent interaction with the rest of the page.
    let node: Element | null | undefined = modals.at(-1)?.panel.parentElement;
    while (node && node !== doc.body) {
      const parent = node.parentNode as Element | ShadowRoot | null;
      for (const sibling of parent?.children ?? []) {
        if (sibling !== node && sibling instanceof HTMLElement) {
          inertBefore.set(sibling, sibling.inert);
          sibling.inert = true;
        }
      }
      node = parent instanceof ShadowRoot ? parent.host : parent;
    }
  };

  const keydown = (event: KeyboardEvent) => {
    const { panel, onClose } = modals.at(-1)!;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    } else if (event.key === 'Tab' && !hasFocus(panel)) {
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
    updateStack();
    if (!wasTop) return;
    if (modal.opener?.isConnected) {
      (modal.opener as HTMLElement).focus({ preventScroll: true });
    }
    const top = modals.at(-1);
    if (top && !hasFocus(top.panel)) {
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
      // The opener was in a modal that closed in the same update, which already returned focus.
      if (!modal.opener?.isConnected) modal.opener = deepActiveElement(doc);
      updateStack();
      if (nested < 0 && !hasFocus(modal.panel)) {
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
  // The panel's own root also works in a closed shadow root.
  const root = panel.getRootNode() as Document | ShadowRoot;
  const elements = descendants(panel).filter(
    (element) => element.tabIndex >= 0 || element.matches(misreported)
  );
  if (last) elements.reverse();
  for (const element of elements) {
    // Tab enters a group of radios at the checked one, unless that cannot take focus.
    const checked =
      isRadio(element) &&
      elements.find(
        (other) => isRadio(other) && other.checked && sameGroup(other, element)
      );
    for (const target of [checked || element, element]) {
      target.focus();
      if (deepActiveElement(root) === target) return;
    }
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

function hasFocus(panel: HTMLElement) {
  // Not the document: the panel can be in a shadow root itself.
  const root = panel.getRootNode() as Document | ShadowRoot;
  return panel.contains(root.activeElement);
}

function deepActiveElement(root: DocumentOrShadowRoot): Element | null {
  const active = root.activeElement;
  return (active?.shadowRoot && deepActiveElement(active.shadowRoot)) ?? active;
}

function sameGroup(a: HTMLInputElement, b: HTMLInputElement) {
  return (
    a.name !== '' &&
    a.name === b.name &&
    a.form === b.form &&
    a.getRootNode() === b.getRootNode()
  );
}

function isRadio(element: Element): element is HTMLInputElement {
  return element.matches('input[type="radio"]');
}
