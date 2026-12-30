import { useEffect, useMemo, useRef } from 'react';
import { activateModal, getOpener } from './modal-lifecycle';

/**
 * While `open`, keep focus inside the panel, close on Escape and make the page inert. Closing
 * returns focus to the opener. Put the returned ref on the panel, with `tabIndex={-1}`.
 */
export function useModal(open: boolean, onClose?: () => void) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const opener = useMemo(() => (open ? getOpener() : null), [open]);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (open && panel.current) {
      return activateModal(panel.current, () => close.current?.(), opener);
    }
  }, [open, opener]);
  return panel;
}
