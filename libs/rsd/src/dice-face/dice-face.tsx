import { css, html } from 'react-strict-dom';
import { colorTokens } from '../tokens.stylex';

export interface DiceFaceProps {
  /** A value from 1 to 6. Missing or invalid values show an unrolled die. */
  value?: number;
  size?: 'small' | 'medium' | 'large';
  /** Override the default spoken value. */
  label?: string;
  /** Use inside a control that already provides an accessible name. */
  decorative?: boolean;
}

const pips = [
  [],
  [[32, 32]],
  [
    [18, 18],
    [46, 46],
  ],
  [
    [18, 18],
    [32, 32],
    [46, 46],
  ],
  [
    [18, 18],
    [46, 18],
    [18, 46],
    [46, 46],
  ],
  [
    [18, 18],
    [46, 18],
    [32, 32],
    [18, 46],
    [46, 46],
  ],
  [
    [18, 18],
    [46, 18],
    [18, 32],
    [46, 32],
    [18, 46],
    [46, 46],
  ],
];
// SVG images use their own monochrome ink; the surrounding face uses theme tokens.
const sources = pips.map(
  (points, value) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="currentColor">${
        value
          ? points
              .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5"/>`)
              .join('')
          : '<path d="M24 30h16v4H24z"/>'
      }</svg>`,
    )}`,
);
const styles = css.create({
  face: {
    display: 'block',
    flexShrink: 0,
    backgroundColor: colorTokens.paletteSurface100,
    borderColor: colorTokens.paletteSurface650,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 0,
    objectFit: 'contain',
  },
  small: { width: 24, height: 24 },
  medium: { width: 36, height: 36 },
  large: { width: 56, height: 56 },
});

/** SVG die artwork for hosts that support SVG image data URIs. */
export function DiceFace({
  value,
  size = 'medium',
  label,
  decorative = false,
}: DiceFaceProps) {
  const face =
    Number.isInteger(value) && value! >= 1 && value! <= 6 ? value! : 0;
  return (
    <html.img
      src={sources[face]}
      alt={
        decorative
          ? ''
          : (label ?? (face ? `Die showing ${face}` : 'Unrolled die'))
      }
      aria-hidden={decorative || undefined}
      style={[styles.face, styles[size]]}
    />
  );
}
