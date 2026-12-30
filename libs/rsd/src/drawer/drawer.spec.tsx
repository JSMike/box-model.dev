import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from '../dialog';
import { Drawer } from './drawer';

const press = (key: string) =>
  fireEvent.keyDown(document.activeElement ?? document, { key });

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

// jsdom does not move focus on Tab. In a browser it reaches these guards.
const tabPastStart = (panel: Element) =>
  (panel.previousElementSibling as HTMLElement).focus();
const tabPastEnd = (panel: Element) =>
  (panel.nextElementSibling as HTMLElement).focus();

function shadowButton() {
  const host = document.createElement('div');
  const inner = document.createElement('button');
  host.attachShadow({ mode: 'open' }).append(inner);
  return { host, inner };
}

describe('Drawer', () => {
  afterEach(cleanup);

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
    const { drawer } = openDrawer();
    const first = screen.getByRole('button', { name: 'Close drawer' });
    const last = screen.getByRole('button', { name: 'Reset' });

    last.focus();
    tabPastEnd(drawer);
    expect(document.activeElement).toBe(first);
    tabPastStart(drawer);
    expect(document.activeElement).toBe(last);

    // After a click on the backdrop.
    last.blur();
    press('Tab');
    expect(document.activeElement).toBe(drawer);
  });

  it('wraps to a radio group or into a web component', () => {
    render(
      <Drawer open title="Sort">
        <input type="radio" name="sort" aria-label="New" defaultChecked />
        <input type="radio" name="sort" aria-label="Old" />
      </Drawer>
    );
    const drawer = screen.getByRole('dialog');
    tabPastStart(drawer);
    expect(document.activeElement).toBe(screen.getByLabelText('New'));

    // The checked radio cannot take focus. Radios without a name are not a group.
    screen.getByLabelText<HTMLInputElement>('New').disabled = true;
    tabPastStart(drawer);
    expect(document.activeElement).toBe(screen.getByLabelText('Old'));
    for (const radio of screen.getAllByRole<HTMLInputElement>('radio')) {
      radio.disabled = false;
      radio.name = '';
    }
    tabPastStart(drawer);
    expect(document.activeElement).toBe(screen.getByLabelText('Old'));

    const { host, inner } = shadowButton();
    drawer.append(host);
    tabPastStart(drawer);
    expect(host.shadowRoot?.activeElement).toBe(inner);

    inner.disabled = true;
    host.tabIndex = 0;
    tabPastStart(drawer);
    expect(document.activeElement).toBe(host);
    expect(host.shadowRoot?.activeElement).toBeNull();
  });

  it('returns focus to an opener in a web component', () => {
    const { host, inner } = shadowButton();
    document.body.append(host);
    inner.focus();
    const { rerender } = render(<Drawer open title="Filters" />);
    expect(document.activeElement).toBe(screen.getByRole('dialog'));
    rerender(<Drawer open={false} title="Filters" />);
    expect(host.shadowRoot?.activeElement).toBe(inner);
    host.remove();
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
    rerender(<Drawer open title="Settings" aria-label="Quick settings" />);
    expect(screen.getByRole('dialog', { name: 'Quick settings' })).toBeTruthy();
    rerender(<Drawer open title="Settings" aria-label=" " />);
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeTruthy();
  });
});
