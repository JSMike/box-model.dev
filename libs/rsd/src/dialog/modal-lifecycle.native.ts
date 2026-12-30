// Native hosts retain the RSD presentation; browser DOM focus handling is separate.
export function getOpener(): Element | null {
  return null;
}

export function activateModal(
  _panel: HTMLElement,
  _onClose: () => void,
  _opener: Element | null
) {
  return () => {};
}
