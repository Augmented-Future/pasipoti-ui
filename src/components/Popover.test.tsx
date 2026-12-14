import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { Popover } from './Popover';

afterEach(cleanup);

function Host(props: Partial<React.ComponentProps<typeof Popover>>) {
  const ref = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={ref}>trigger</button>
      <Popover open onClose={() => {}} anchorRef={ref} aria-label="pop" {...props}>
        <button>inside</button>
      </Popover>
    </>
  );
}

describe('Popover sizing and focus', () => {
  it('pads md by default, sm and none on request', () => {
    const { rerender } = render(<Host />);
    expect(screen.getByRole('dialog').className).toContain('p-4');
    rerender(<Host padding="sm" />);
    expect(screen.getByRole('dialog').className).toContain('p-2');
    rerender(<Host padding="none" />);
    expect(screen.getByRole('dialog').className).toContain('p-0');
  });

  it('is wider than 384px by default and still clamps to the screen', () => {
    render(<Host />);
    const cls = screen.getByRole('dialog').className;
    expect(cls).toContain('max-w-[min(32rem,calc(100vw-1rem))]');
  });

  it('width and maxWidth props set the size (numbers are px)', () => {
    render(<Host width={320} maxWidth="40rem" />);
    const el = screen.getByRole('dialog');
    expect(el.style.width).toBe('320px');
    expect(el.style.maxWidth).toContain('40rem');
    expect(el.style.maxWidth).toContain('100vw');
  });

  it('moves focus into the panel by default', () => {
    render(<Host />);
    expect(screen.getByText('inside')).toHaveFocus();
  });

  it('autoFocus={false} leaves focus where it was', () => {
    render(<Host autoFocus={false} />);
    expect(screen.getByText('inside')).not.toHaveFocus();
  });

  it('wraps long content', () => {
    render(<Host />);
    expect(screen.getByRole('dialog').className).toContain('break-words');
  });
});
