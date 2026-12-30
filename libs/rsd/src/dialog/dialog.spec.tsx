import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from './dialog';

const escape = () => fireEvent.keyDown(document, { key: 'Escape' });
const dialog = (name: string) => screen.queryByRole('dialog', { name });
const isInert = (element: Element | null) =>
  !!(element?.closest('[data-page]') as HTMLElement | null)?.inert;

/** Dialog B opens from A, either as its sibling or inside it. */
function Stack({ nested = false }: { nested?: boolean }) {
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const inner = (
    <Dialog open={b} title="B" onClose={() => setB(false)}>
      <button onClick={() => setA(false)}>Close A</button>
    </Dialog>
  );
  return (
    <>
      <div data-page>
        <button onClick={() => setA(true)}>Open A</button>
      </div>
      <Dialog open={a} title="A" onClose={() => setA(false)}>
        <button onClick={() => setB(true)}>Open B</button>
        {nested ? inner : null}
      </Dialog>
      {nested ? null : inner}
    </>
  );
}

function openWith(name: string) {
  const button = screen.getByRole('button', { name });
  button.focus();
  fireEvent.click(button);
  return button;
}

describe('Dialog', () => {
  afterEach(() => {
    cleanup();
    document.body.removeAttribute('style');
  });

  it.each([false, true])(
    'closes stacked dialogs one at a time (nested: %s)',
    (nested) => {
      render(<Stack nested={nested} />);
      const openA = openWith('Open A');
      const openB = openWith('Open B');
      expect(document.activeElement).toBe(dialog('B'));

      escape();
      expect(dialog('B')).toBeNull();
      expect(dialog('A')).not.toBeNull();
      expect(document.activeElement).toBe(openB);
      expect(isInert(openA)).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');

      escape();
      expect(dialog('A')).toBeNull();
      expect(document.activeElement).toBe(openA);
      expect(isInert(openA)).toBe(false);
      expect(document.body.style.overflow).toBe('');
    }
  );

  it('restores the page when the lower dialog closes first', () => {
    render(<Stack />);
    const openA = openWith('Open A');
    openWith('Open B');
    fireEvent.click(screen.getByRole('button', { name: 'Close A' }));
    expect(dialog('A')).toBeNull();
    expect(isInert(openA)).toBe(true);
    expect(dialog('B')!.contains(document.activeElement)).toBe(true);

    escape();
    expect(document.activeElement).toBe(openA);
    expect(isInert(openA)).toBe(false);
    expect(document.body.style.overflow).toBe('');
  });

  it('keeps an autofocused control focused and returns focus to the opener', () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open</button>
          <Dialog open={open} title="Name" onClose={() => setOpen(false)}>
            <input autoFocus aria-label="Name field" />
          </Dialog>
        </>
      );
    }
    render(<Example />);
    const opener = openWith('Open');
    expect(document.activeElement).toBe(screen.getByLabelText('Name field'));
    escape();
    expect(document.activeElement).toBe(opener);
  });

  it('returns focus to the page after one dialog replaces another', () => {
    function Example() {
      const [step, setStep] = useState('');
      return (
        <>
          <button onClick={() => setStep('edit')}>Open</button>
          {/* Declared first, but opened from the other one. */}
          <Dialog
            open={step === 'confirm'}
            title="Confirm"
            onClose={() => setStep('')}
          />
          <Dialog open={step === 'edit'} title="Edit">
            <button onClick={() => setStep('confirm')}>Delete</button>
          </Dialog>
        </>
      );
    }
    render(<Example />);
    const opener = openWith('Open');
    openWith('Delete');
    expect(document.activeElement).toBe(dialog('Confirm'));
    escape();
    expect(document.activeElement).toBe(opener);
  });

  it('shows the last opened dialog on top', () => {
    const both = (a: boolean, b: boolean) => (
      <>
        <Dialog open={b} title="B" />
        <Dialog open={a} title="A" />
      </>
    );
    const layer = (name: string) =>
      Number(dialog(name)?.parentElement?.style.zIndex);
    const { rerender } = render(both(true, false));
    rerender(both(true, true));
    expect(layer('B')).toBeGreaterThan(layer('A'));
  });

  it.each(['open', 'closed'] as const)('works in %s shadow roots', (mode) => {
    const host = document.body.appendChild(document.createElement('div'));
    const outside = document.body.appendChild(document.createElement('div'));
    const container = document.createElement('div');
    const shadow = host.attachShadow({ mode });
    shadow.append(container);
    const { unmount } = render(
      <Dialog open title="Embedded">
        <button>Save</button>
      </Dialog>,
      { container }
    );
    expect(outside.inert).toBe(true);
    const save = [...container.querySelectorAll('button')].at(-1)!;
    save.focus();
    fireEvent.keyDown(save, { key: 'Tab', composed: true });
    expect(shadow.activeElement).toBe(save);
    // The guard after the panel sends focus back to the first control.
    const guards = container.querySelectorAll<HTMLElement>('[aria-hidden]');
    guards[guards.length - 1].focus();
    expect(shadow.activeElement).toBe(container.querySelector('button'));
    unmount();
    expect(outside.inert).toBeFalsy();
    host.remove();
    outside.remove();
  });

  it('takes an explicit name', () => {
    render(<Dialog open title="Photo" aria-label="Image preview" />);
    expect(dialog('Image preview')).not.toBeNull();
  });
});
