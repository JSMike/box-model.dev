// Native hosts retain the RSD presentation; browser DOM focus handling is separate.
export function activateModal(_panel: HTMLElement, _onClose: () => void) {
  return () => {};
}
