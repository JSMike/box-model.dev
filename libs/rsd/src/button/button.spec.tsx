import { createRef } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './button';

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeTruthy();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick} disabled>Click me</Button>);

    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('gives callers the control and its accessible state', () => {
    const buttonRef = createRef<HTMLButtonElement>();
    render(
      <Button buttonRef={buttonRef} aria-expanded={true} aria-controls="menu">
        Menu
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Menu', expanded: true });
    expect(buttonRef.current).toBe(button);
    expect(button.getAttribute('aria-controls')).toBe('menu');
    expect(button.getAttribute('type')).toBe('button');
  });

  it('removes the destination from a disabled link', () => {
    const { rerender } = render(<Button href="/next">Next</Button>);
    expect(screen.getByText('Next').getAttribute('href')).toBe('/next');
    rerender(
      <Button href="/next" disabled>
        Next
      </Button>
    );
    expect(screen.getByText('Next').hasAttribute('href')).toBe(false);
  });

  it('applies disabled attribute', () => {
    render(<Button disabled>Click me</Button>);
    expect(screen.getByRole('button')).toHaveProperty('disabled', true);
  });
});
