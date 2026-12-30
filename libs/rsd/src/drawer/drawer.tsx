import { css, html } from 'react-strict-dom';
import { Button } from '../button';
import { CloseControl } from '../close-control';
import { useModal } from '../dialog/use-modal';
import { insetFocusRing } from '../utils/focus-ring';
import {
  drawerTokens,
  shadowTokens,
  spaceTokens,
  typographyTokens,
} from '../tokens.stylex';

export type DrawerPlacement = 'right' | 'left' | 'top' | 'bottom';

export interface DrawerProps {
  open: boolean;
  placement?: DrawerPlacement;
  title?: string;
  /** Accessible name for a drawer without a visible title. Overrides `title` when both are set. */
  'aria-label'?: string;
  body?: React.ReactNode;
  actions?: React.ReactNode;
  noBackdropClose?: boolean;
  showCloseControl?: boolean;
  onClose?: () => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  children?: React.ReactNode;
}

const styles = css.create({
  overlay: {
    position: 'fixed',
    insetBlockStart: 0,
    insetBlockEnd: 0,
    insetInlineStart: 0,
    insetInlineEnd: 0,
    backgroundColor: drawerTokens.overlayColor,
    display: 'flex',
    paddingTop: spaceTokens.insetMd,
    paddingBottom: spaceTokens.insetMd,
    paddingLeft: spaceTokens.insetMd,
    paddingRight: spaceTokens.insetMd,
    zIndex: 1000,
  },
  panel: {
    backgroundColor: drawerTokens.background,
    boxShadow: drawerTokens.shadow ?? shadowTokens.elevationMd,
    borderWidth: drawerTokens.borderWidth,
    borderStyle: 'solid',
    borderColor: drawerTokens.border,
    borderRadius: 0,
    width: drawerTokens.width,
    maxWidth: drawerTokens.maxWidth,
    maxHeight: '100%',
    minHeight: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: drawerTokens.bodyGap,
  },
  spacer: {
    flexGrow: 1,
  },
  header: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: drawerTokens.bodyGap,
    paddingTop: spaceTokens.insetLg,
    paddingBottom: spaceTokens.insetLg,
    paddingLeft: spaceTokens.insetLg,
    paddingRight: spaceTokens.insetLg,
    color: drawerTokens.headerText,
  },
  title: {
    marginTop: 0,
    marginBottom: 0,
    fontSize: typographyTokens.fontSizeLg,
    fontWeight: typographyTokens.fontWeightSemibold,
  },
  body: {
    minHeight: 0,
    overflowY: 'auto',
    paddingTop: spaceTokens.insetMd,
    paddingBottom: spaceTokens.insetMd,
    paddingLeft: spaceTokens.insetLg,
    paddingRight: spaceTokens.insetLg,
    color: drawerTokens.headerText,
    display: 'flex',
    flexDirection: 'column',
    gap: drawerTokens.bodyGap,
  },
  footer: {
    paddingTop: spaceTokens.insetMd,
    paddingBottom: spaceTokens.insetLg,
    paddingLeft: spaceTokens.insetLg,
    paddingRight: spaceTokens.insetLg,
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: drawerTokens.footerGap,
  },
});

const placementStyles: Record<DrawerPlacement, ReturnType<typeof css.create>['overlay']> = {
  right: {
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },
  left: {
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  top: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  bottom: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
};

export function Drawer({
  open,
  placement = 'right',
  title,
  'aria-label': explicitLabel,
  body,
  actions,
  noBackdropClose,
  showCloseControl = true,
  onClose,
  primaryActionLabel,
  onPrimaryAction,
  children,
}: DrawerProps) {
  const panel = useModal(open, onClose);
  const label = explicitLabel?.trim() || title?.trim() || undefined;
  if (!open) {
    return null;
  }

  const handleBackdropClick = () => {
    if (!noBackdropClose) {
      onClose?.();
    }
  };

  return (
    <html.div
      style={[styles.overlay, placementStyles[placement]]}
      role="none"
      onClick={handleBackdropClick}
    >
      <html.div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal={true}
        aria-label={label}
        style={styles.panel}
        onClick={(event) => event.stopPropagation()}
      >
        {(title || showCloseControl) && (
          <html.div style={styles.header}>
            {title ? (
              <html.h2 style={styles.title}>{title}</html.h2>
            ) : (
              <html.span style={styles.spacer} />
            )}
            {showCloseControl ? <CloseControl label="Close drawer" onClose={onClose} /> : null}
          </html.div>
        )}

        <html.div
          role="region"
          aria-label={label ? `${label} content` : 'Drawer content'}
          tabIndex={0}
          style={[styles.body, insetFocusRing]}
        >
          {body ?? children}
        </html.div>

        {(actions || primaryActionLabel) && (
          <html.div style={styles.footer}>
            {actions}
            {primaryActionLabel ? (
              <Button variant="primary" onClick={onPrimaryAction}>
                {primaryActionLabel}
              </Button>
            ) : null}
          </html.div>
        )}
      </html.div>
    </html.div>
  );
}

export default Drawer;
