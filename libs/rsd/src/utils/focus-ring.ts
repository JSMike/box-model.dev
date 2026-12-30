// Browser focus indicators. Native bundlers resolve focus-ring.native.ts instead.
import { css } from 'react-strict-dom';
import { buttonTokens } from '../tokens.stylex';

const styles = css.create({
  // The shadow fills the gap inside the outline. One of the two bands stands out on any surface.
  ring: {
    outlineWidth: buttonTokens.focusRingWidth,
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineColor: buttonTokens.focusRingColor,
    outlineOffset: buttonTokens.focusOffset,
    boxShadow: {
      default: 'none',
      ':focus-visible': buttonTokens.focusRingShadow,
    },
  },
  // For regions that fill their container and would have an outer ring covered or cut off.
  inset: {
    outlineWidth: buttonTokens.focusRingWidth,
    outlineStyle: { default: 'none', ':focus-visible': 'solid' },
    outlineColor: buttonTokens.focusRingColor,
    outlineOffset: '-3px',
  },
});

export const focusRing = styles.ring;
export const insetFocusRing = styles.inset;
