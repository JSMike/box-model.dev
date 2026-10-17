import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DiceFace } from './dice-face';

describe('DiceFace', () => {
  it.each([1, 2, 3, 4, 5, 6])('labels and depicts the value %i', (value) => {
    render(<DiceFace value={value} />);
    const source = screen
      .getByRole('img', { name: `Die showing ${value}` })
      .getAttribute('src')!;
    const svg = new DOMParser().parseFromString(
      decodeURIComponent(source.split(',')[1]),
      'image/svg+xml',
    );
    expect(svg.querySelector('parsererror')).toBeNull();
    expect(svg.querySelectorAll('circle')).toHaveLength(value);
    expect(svg.querySelector('text')).toBeNull();
  });

  it('distinguishes an unrolled die and lets named controls hide decorative artwork', () => {
    const { rerender } = render(<DiceFace />);
    expect(screen.getByRole('img', { name: 'Unrolled die' })).toBeTruthy();
    rerender(<DiceFace value={3} decorative />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
