import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Progress } from './progress';

describe('Progress', () => {
  afterEach(cleanup);

  it('is named by its visible label', () => {
    render(<Progress value={3} max={4} label="Uploading" />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar.getAttribute('aria-valuenow')).toBe('3');
    expect(bar.getAttribute('aria-valuemax')).toBe('4');
    expect(screen.getByText('75%')).toBeTruthy();
  });

  it('has a default name', () => {
    render(<Progress value={50} />);
    expect(screen.getByRole('progressbar', { name: 'Progress' })).toBeTruthy();
  });
});
