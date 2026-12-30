import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Textarea } from './textarea';

it('forwards labelling and validation attributes to the control', () => {
  render(
    <>
      <label htmlFor="notes">Notes</label>
      <Textarea id="notes" aria-describedby="help" aria-invalid={true} />
      <p id="help">Up to 200 characters</p>
    </>
  );
  const control = screen.getByRole('textbox', { name: 'Notes' });
  expect(control.getAttribute('aria-describedby')).toBe('help');
  expect(control.getAttribute('aria-invalid')).toBe('true');
});
