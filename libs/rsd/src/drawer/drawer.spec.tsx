import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from '../dialog';
import { Drawer } from './drawer';

const press = (key: string, init = {}) =>
  fireEvent.keyDown(document.activeElement ?? document, { key, ...init });

function Example({ noBackdropClose = false }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open filters</button>
      <Drawer
        open={open}
        title="Filters"
        noBackdropClose={noBackdropClose}
        onClose={() => setOpen(false)}
        actions={<button onClick={() => setConfirm(true)}>Reset</button>}
      >
        Body
      </Drawer>
      <Dialog open={confirm} title="Reset?" onClose={() => setConfirm(false)} />
    </>
  );
}

function openDrawer() {
  const opener = screen.getByRole('button', { name: 'Open filters' });
  opener.focus();
  fireEvent.click(opener);
  return { opener, drawer: screen.getByRole('dialog', { name: 'Filters' }) };
}

describe('Drawer', () => {
  // jsdom has no layout, so nothing would count as a visible Tab stop.
  const rects = vi
    .spyOn(Element.prototype, 'getClientRects')
    .mockReturnValue([{}] as unknown as DOMRectList);

  afterEach(() => {
    cleanup();
    rects.mockClear();
  });

  it('moves focus inside, closes on Escape and returns focus', () => {
    render(<Example noBackdropClose />);
    const { opener, drawer } = openDrawer();
    expect(document.activeElement).toBe(drawer);
    expect(opener.inert).toBe(true);

    press('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
    expect(opener.inert).toBeFalsy();
  });

  it('keeps Tab inside', () => {
    render(<Example />);
    openDrawer();
    const first = screen.getByRole('button', { name: 'Close drawer' });
    const last = screen.getByRole('button', { name: 'Reset' });

    last.focus();
    press('Tab');
    expect(document.activeElement).toBe(first);
    press('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('keeps Tab inside when the edge is a radio group or a web component', () => {
    render(
      <Drawer open title="Sort">
        <input type="radio" name="sort" aria-label="New" defaultChecked />
        <input type="radio" name="sort" aria-label="Old" />
      </Drawer>
    );
    const first = screen.getByRole('button', { name: 'Close drawer' });
    // Tab skips "Old", because another radio in the group is checked.
    screen.getByLabelText('New').focus();
    press('Tab');
    expect(document.activeElement).toBe(first);

    const host = document.createElement('div');
    const inner = document.createElement('button');
    host.attachShadow({ mode: 'open' }).append(inner);
    screen.getByRole('dialog').append(host);
    press('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(host);
    expect(host.shadowRoot?.activeElement).toBe(inner);
    press('Tab');
    expect(document.activeElement).toBe(first);
  });

  it('stacks with a dialog opened from it', () => {
    render(<Example />);
    openDrawer();
    const reset = screen.getByRole('button', { name: 'Reset' });
    reset.focus();
    fireEvent.click(reset);

    press('Escape');
    expect(screen.queryByRole('dialog', { name: 'Reset?' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeTruthy();
    expect(document.activeElement).toBe(reset);
  });

  it('takes an explicit name, unless it is blank', () => {
    const { rerender } = render(<Drawer open aria-label="Quick settings" />);
    expect(screen.getByRole('dialog', { name: 'Quick settings' })).toBeTruthy();
    rerender(<Drawer open title="Settings" aria-label=" " />);
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy();
  });
});
