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

  it('takes an explicit name', () => {
    render(<Dialog open aria-label="Image preview" />);
    expect(dialog('Image preview')).not.toBeNull();
  });
});
