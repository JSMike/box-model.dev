import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Select } from './select';

describe('Select', () => {
  it('disables the control, not only its appearance', () => {
    const options = [{ value: 'a', label: 'A' }];
    const { rerender } = render(
      <Select aria-label="Pick" options={options} disabled />
    );
    expect(screen.getByLabelText('Pick')).toHaveProperty('disabled', true);
    rerender(<Select aria-label="Pick" options={options} />);
    expect(screen.getByLabelText('Pick')).toHaveProperty('disabled', false);
  });
});
